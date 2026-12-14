package com.example.fooddelivery.service;

import com.example.fooddelivery.model.*;
import com.example.fooddelivery.producer.OrderEventProducer;
import com.example.fooddelivery.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceCancellationTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private CartService cartService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private RestaurantRepository restaurantRepository;

    @Mock
    private MenuItemRepository menuItemRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private DeliveryRepository deliveryRepository;

    @Mock
    private OrderEventProducer orderEventProducer;

    @Mock
    private PaymentService paymentService;

    @Mock
    private DeliveryService deliveryService;

    @InjectMocks
    private OrderService orderService;

    @Test
    void acceptsValidOrderStatusTransition() {
        Order order = order(OrderStatus.PENDING);
        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = orderService.updateOrderStatus(10L, OrderStatus.CONFIRMED);

        assertEquals(OrderStatus.CONFIRMED, result.getStatus());
        verify(orderEventProducer).sendOrderUpdatedEvent(any(), eq(OrderStatus.PENDING), eq(OrderStatus.CONFIRMED));
    }

    @Test
    void rejectsInvalidOrderStatusTransition() {
        Order order = order(OrderStatus.PENDING);
        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));

        assertThrows(IllegalStateException.class,
                () -> orderService.updateOrderStatus(10L, OrderStatus.DELIVERED));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void statusUpdateCancellationAlsoCancelsPaymentAndDelivery() {
        Order order = order(OrderStatus.PENDING);
        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        orderService.updateOrderStatus(10L, OrderStatus.CANCELLED);

        assertEquals(OrderStatus.CANCELLED, order.getStatus());
        verify(deliveryService).cancelDelivery(30L);
        verify(paymentService).cancelPayment(20L);
        verify(orderEventProducer).sendOrderCancelledEvent(any(), any());
    }

    @Test
    void repeatedCancellationReconcilesRelatedRecordsWithoutPublishingAnotherEvent() {
        Order order = order(OrderStatus.CANCELLED);
        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        orderService.cancelOrder(10L, "repeat");

        verify(deliveryService).cancelDelivery(30L);
        verify(paymentService).cancelPayment(20L);
        verify(orderEventProducer, never()).sendOrderCancelledEvent(any(), any());
    }

    @Test
    void deliveredOrderCannotBeCancelled() {
        Order order = order(OrderStatus.DELIVERED);
        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));

        assertThrows(IllegalStateException.class, () -> orderService.cancelOrder(10L, "late"));
        verify(deliveryService, never()).cancelDelivery(any());
        verify(paymentService, never()).cancelPayment(any());
    }

    private Order order(OrderStatus status) {
        User user = User.builder().id(2L).firstName("Test").lastName("User").build();
        Restaurant restaurant = Restaurant.builder().id(1L).name("Test Restaurant").build();
        Order order = Order.builder()
                .id(10L)
                .orderNumber("ORD-TEST-10")
                .user(user)
                .restaurant(restaurant)
                .items(new HashSet<>())
                .status(status)
                .paymentStatus(PaymentStatus.PENDING)
                .subtotal(BigDecimal.ZERO)
                .deliveryFee(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .build();
        Payment payment = Payment.builder()
                .id(20L)
                .order(order)
                .paymentMethod(PaymentMethod.CASH_ON_DELIVERY)
                .amount(BigDecimal.ZERO)
                .status(PaymentStatus.PENDING)
                .refundedAmount(BigDecimal.ZERO)
                .build();
        Delivery delivery = Delivery.builder()
                .id(30L)
                .order(order)
                .status(DeliveryStatus.PENDING)
                .build();
        order.setPayment(payment);
        order.setDelivery(delivery);
        return order;
    }
}
