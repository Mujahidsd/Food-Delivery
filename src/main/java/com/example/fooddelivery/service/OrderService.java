package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.CreateOrderRequest;
import com.example.fooddelivery.dto.DeliveryAddressDto;
import com.example.fooddelivery.dto.DeliveryDto;
import com.example.fooddelivery.dto.OrderDto;
import com.example.fooddelivery.dto.OrderItemDto;
import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.event.OrderEvent;
import com.example.fooddelivery.model.*;
import com.example.fooddelivery.repository.*;
import com.example.fooddelivery.producer.OrderEventProducer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartService cartService;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final PaymentRepository paymentRepository;
    private final DeliveryRepository deliveryRepository;
    private final OrderEventProducer orderEventProducer;
    private final PaymentService paymentService;
    private final DeliveryService deliveryService;

    @Transactional
    public OrderDto createOrder(Long userId, CreateOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalStateException("Cart is empty"));

        if (cart.isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        Restaurant restaurant = restaurantRepository.findById(cart.getRestaurantId())
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found"));

        BigDecimal minimumOrder = restaurant.getMinimumOrderAmount();
        if (cart.getSubtotal().compareTo(minimumOrder) < 0) {
            throw new IllegalStateException("Minimum order amount is " + minimumOrder);
        }

        Order order = buildOrder(user, restaurant, cart, request);
        order = orderRepository.save(order);

        Payment payment = paymentService.createPayment(order, request.getPaymentMethod());
        paymentRepository.save(payment);

        Delivery delivery = deliveryService.createDelivery(order);
        deliveryRepository.save(delivery);

        cartRepository.deleteByUserId(userId);

        OrderDto orderDto = convertToDto(order);
        orderEventProducer.sendOrderCreatedEvent(orderDto);

        log.info("Created order {} for user {}", order.getOrderNumber(), userId);
        return orderDto;
    }

    public OrderDto getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));
        return convertToDto(order);
    }

    public OrderDto getOrderByNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderNumber));
        return convertToDto(order);
    }

    public List<OrderDto> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<OrderDto> getRestaurantOrders(Long restaurantId) {
        return orderRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<OrderDto> getRestaurantActiveOrders(Long restaurantId) {
        List<OrderStatus> activeStatuses = List.of(
                OrderStatus.CONFIRMED,
                OrderStatus.PREPARING,
                OrderStatus.READY_FOR_PICKUP
        );
        return orderRepository.findByRestaurantIdAndStatusIn(restaurantId, activeStatuses).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "orders", key = "#orderId")
    public OrderDto updateOrderStatus(Long orderId, OrderStatus newStatus) {
        if (newStatus == OrderStatus.CANCELLED) {
            return cancelOrder(orderId, "Cancelled through order status update");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        OrderStatus previousStatus = order.getStatus();
        if (previousStatus == newStatus) {
            return convertToDto(order);
        }

        if (!isValidTransition(previousStatus, newStatus)) {
            throw new IllegalStateException("Invalid status transition from " + previousStatus + " to " + newStatus);
        }

        order.setStatus(newStatus);
        order = orderRepository.save(order);

        OrderDto orderDto = convertToDto(order);
        orderEventProducer.sendOrderUpdatedEvent(orderDto, previousStatus, newStatus);

        log.info("Updated order {} status from {} to {}", order.getOrderNumber(), previousStatus, newStatus);
        return orderDto;
    }

    @Transactional
    @CacheEvict(value = "orders", key = "#orderId")
    public OrderDto cancelOrder(Long orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new IllegalStateException("Cannot cancel order in status: " + order.getStatus());
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            cancelRelatedRecords(order);
            return convertToDto(orderRepository.save(order));
        }

        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelledAt(LocalDateTime.now());
        order.setCancellationReason(reason);
        order = orderRepository.save(order);

        cancelRelatedRecords(order);
        order = orderRepository.save(order);

        OrderDto orderDto = convertToDto(order);
        orderEventProducer.sendOrderCancelledEvent(orderDto, reason);

        log.info("Cancelled order {} with reason: {}", order.getOrderNumber(), reason);
        return orderDto;
    }

    private void cancelRelatedRecords(Order order) {
        if (order.getDelivery() != null) {
            deliveryService.cancelDelivery(order.getDelivery().getId());
        }
        if (order.getPayment() != null) {
            paymentService.cancelPayment(order.getPayment().getId());
        }
    }

    private Order buildOrder(User user, Restaurant restaurant, Cart cart, CreateOrderRequest request) {
        String orderNumber = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .user(user)
                .restaurant(restaurant)
                .status(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .deliveryAddress(mapToDeliveryAddress(request.getDeliveryAddress()))
                .specialInstructions(request.getSpecialInstructions())
                .deliveryFee(restaurant.getDeliveryFee())
                .taxAmount(cart.getSubtotal().multiply(BigDecimal.valueOf(0.05)).setScale(2, RoundingMode.HALF_UP))
                .build();

        for (CartItem cartItem : cart.getItems().values()) {
            MenuItem menuItem = menuItemRepository.findById(cartItem.getMenuItemId())
                    .orElseThrow(() -> new IllegalArgumentException("Menu item not found: " + cartItem.getMenuItemId()));

            OrderItem orderItem = OrderItem.builder()
                    .menuItem(menuItem)
                    .quantity(cartItem.getQuantity())
                    .unitPrice(cartItem.getUnitPrice())
                    .specialInstructions(cartItem.getSpecialInstructions())
                    .build();
            orderItem.calculateTotalPrice();
            order.addItem(orderItem);
        }

        return order;
    }

    private DeliveryAddress mapToDeliveryAddress(DeliveryAddressDto dto) {
        if (dto == null) return null;
        return DeliveryAddress.builder()
                .addressLine1(dto.getAddressLine1())
                .addressLine2(dto.getAddressLine2())
                .city(dto.getCity())
                .state(dto.getState())
                .postalCode(dto.getPostalCode())
                .country(dto.getCountry())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .contactName(dto.getContactName())
                .contactPhone(dto.getContactPhone())
                .build();
    }

    private OrderDto convertToDto(Order order) {
        return OrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUser().getId())
                .userName(order.getUser().getFullName())
                .restaurantId(order.getRestaurant().getId())
                .restaurantName(order.getRestaurant().getName())
                .items(order.getItems().stream().map(this::convertItemToDto).collect(Collectors.toList()))
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .subtotal(order.getSubtotal())
                .deliveryFee(order.getDeliveryFee())
                .taxAmount(order.getTaxAmount())
                .discountAmount(order.getDiscountAmount())
                .totalAmount(order.getTotalAmount())
                .deliveryAddress(convertAddressToDto(order.getDeliveryAddress()))
                .specialInstructions(order.getSpecialInstructions())
                .estimatedDeliveryTime(order.getEstimatedDeliveryTime())
                .actualDeliveryTime(order.getActualDeliveryTime())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .payment(order.getPayment() != null ? convertPaymentToDto(order.getPayment()) : null)
                .delivery(order.getDelivery() != null ? convertDeliveryToDto(order.getDelivery()) : null)
                .build();
    }

    private OrderItemDto convertItemToDto(OrderItem item) {
        return OrderItemDto.builder()
                .id(item.getId())
                .menuItemId(item.getMenuItem().getId())
                .name(item.getMenuItem().getName())
                .imageUrl(item.getMenuItem().getImageUrl())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .totalPrice(item.getTotalPrice())
                .specialInstructions(item.getSpecialInstructions())
                .build();
    }

    private com.example.fooddelivery.dto.DeliveryAddressDto convertAddressToDto(DeliveryAddress address) {
        if (address == null) return null;
        return com.example.fooddelivery.dto.DeliveryAddressDto.builder()
                .addressLine1(address.getAddressLine1())
                .addressLine2(address.getAddressLine2())
                .city(address.getCity())
                .state(address.getState())
                .postalCode(address.getPostalCode())
                .country(address.getCountry())
                .latitude(address.getLatitude())
                .longitude(address.getLongitude())
                .contactName(address.getContactName())
                .contactPhone(address.getContactPhone())
                .build();
    }

    private PaymentDto convertPaymentToDto(Payment payment) {
        return PaymentDto.builder()
                .id(payment.getId())
                .paymentId(payment.getPaymentId())
                .paymentMethod(payment.getPaymentMethod())
                .amount(payment.getAmount())
                .refundedAmount(payment.getRefundedAmount() == null ? BigDecimal.ZERO : payment.getRefundedAmount())
                .currency(payment.getCurrency())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .processedAt(payment.getProcessedAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }

    private DeliveryDto convertDeliveryToDto(Delivery delivery) {
        return DeliveryDto.builder()
                .id(delivery.getId())
                .deliveryPartnerId(delivery.getDeliveryPartner() != null ? delivery.getDeliveryPartner().getId() : null)
                .deliveryPartnerName(delivery.getDeliveryPartner() != null ? delivery.getDeliveryPartner().getFullName() : null)
                .status(delivery.getStatus())
                .pickupLatitude(delivery.getPickupLatitude())
                .pickupLongitude(delivery.getPickupLongitude())
                .dropoffLatitude(delivery.getDropoffLatitude())
                .dropoffLongitude(delivery.getDropoffLongitude())
                .distanceKm(delivery.getDistanceKm())
                .estimatedDurationMinutes(delivery.getEstimatedDurationMinutes())
                .actualDurationMinutes(delivery.getActualDurationMinutes())
                .pickedUpAt(delivery.getPickedUpAt())
                .deliveredAt(delivery.getDeliveredAt())
                .trackingUrl(delivery.getTrackingUrl())
                .otp(delivery.getOtp())
                .createdAt(delivery.getCreatedAt())
                .build();
    }

    private boolean isValidTransition(OrderStatus from, OrderStatus to) {
        return switch (from) {
            case PENDING -> List.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED).contains(to);
            case CONFIRMED -> List.of(OrderStatus.PREPARING, OrderStatus.CANCELLED).contains(to);
            case PREPARING -> List.of(OrderStatus.READY_FOR_PICKUP, OrderStatus.CANCELLED).contains(to);
            case READY_FOR_PICKUP -> List.of(OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED).contains(to);
            case OUT_FOR_DELIVERY -> List.of(OrderStatus.DELIVERED).contains(to);
            case DELIVERED -> List.of(OrderStatus.REFUNDED).contains(to);
            case CANCELLED -> List.of().contains(to);
            case REFUNDED -> List.of().contains(to);
        };
    }
}