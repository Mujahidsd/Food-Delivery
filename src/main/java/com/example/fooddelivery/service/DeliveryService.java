package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.DeliveryDto;
import com.example.fooddelivery.event.OrderEvent;
import com.example.fooddelivery.model.Delivery;
import com.example.fooddelivery.model.DeliveryStatus;
import com.example.fooddelivery.model.Order;
import com.example.fooddelivery.model.PaymentMethod;
import com.example.fooddelivery.model.User;
import com.example.fooddelivery.producer.OrderEventProducer;
import com.example.fooddelivery.repository.DeliveryRepository;
import com.example.fooddelivery.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final UserRepository userRepository;
    private final OrderEventProducer orderEventProducer;
    private final PaymentService paymentService;

    public Delivery createDelivery(Order order) {
        Delivery delivery = Delivery.builder()
                .order(order)
                .status(DeliveryStatus.PENDING)
                .pickupLatitude(order.getRestaurant().getLatitude() != null ? order.getRestaurant().getLatitude() : 12.9716)
                .pickupLongitude(order.getRestaurant().getLongitude() != null ? order.getRestaurant().getLongitude() : 77.5946)
                .dropoffLatitude(order.getDeliveryAddress() != null && order.getDeliveryAddress().getLatitude() != null
                        ? order.getDeliveryAddress().getLatitude() : 12.9716)
                .dropoffLongitude(order.getDeliveryAddress() != null && order.getDeliveryAddress().getLongitude() != null
                        ? order.getDeliveryAddress().getLongitude() : 77.5946)
                .otp(generateOtp())
                .build();

        return deliveryRepository.save(delivery);
    }

    @Transactional
    public DeliveryDto assignDeliveryPartner(Long deliveryId, Long partnerId) {
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new IllegalArgumentException("Delivery not found: " + deliveryId));

        if (delivery.getStatus() != DeliveryStatus.PENDING && delivery.getStatus() != DeliveryStatus.ASSIGNED) {
            throw new IllegalStateException("Cannot assign a delivery in status: " + delivery.getStatus());
        }
        User partner = userRepository.findById(partnerId)
                .orElseThrow(() -> new IllegalArgumentException("Delivery partner not found: " + partnerId));
        if (partner.getRole() != com.example.fooddelivery.model.UserRole.DELIVERY_PARTNER) {
            throw new IllegalArgumentException("User is not a delivery partner: " + partnerId);
        }

        delivery.setDeliveryPartner(partner);
        delivery.setStatus(DeliveryStatus.ASSIGNED);
        delivery = deliveryRepository.save(delivery);

        DeliveryDto deliveryDto = convertToDto(delivery);
        orderEventProducer.sendDeliveryAssignedEvent(deliveryDto);

        log.info("Assigned delivery partner {} to delivery {}", partnerId, deliveryId);
        return deliveryDto;
    }

    @Transactional
    public DeliveryDto cancelDelivery(Long deliveryId) {
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new IllegalArgumentException("Delivery not found: " + deliveryId));

        if (delivery.getStatus() == DeliveryStatus.CANCELLED) {
            return convertToDto(delivery);
        }
        if (delivery.getStatus() != DeliveryStatus.PENDING && delivery.getStatus() != DeliveryStatus.ASSIGNED) {
            throw new IllegalStateException("Cannot cancel delivery in status: " + delivery.getStatus());
        }

        delivery.setStatus(DeliveryStatus.CANCELLED);
        return convertToDto(deliveryRepository.save(delivery));
    }

    @Transactional
    public DeliveryDto updateDeliveryStatus(Long deliveryId, DeliveryStatus newStatus) {
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new IllegalArgumentException("Delivery not found: " + deliveryId));

        DeliveryStatus previousStatus = delivery.getStatus();
        if (previousStatus == newStatus) {
            return convertToDto(delivery);
        }

        if (newStatus == DeliveryStatus.ASSIGNED && delivery.getDeliveryPartner() == null) {
            throw new IllegalStateException("Assign a delivery partner before setting the delivery status to ASSIGNED");
        }
        if (!isValidTransition(previousStatus, newStatus)) {
            throw new IllegalStateException("Invalid delivery status transition from " + previousStatus + " to " + newStatus);
        }

        delivery.setStatus(newStatus);

        switch (newStatus) {
            case PICKED_UP:
                delivery.setPickedUpAt(LocalDateTime.now());
                break;
            case DELIVERED:
                delivery.setDeliveredAt(LocalDateTime.now());
                delivery.getOrder().setStatus(com.example.fooddelivery.model.OrderStatus.DELIVERED);
                delivery.getOrder().setActualDeliveryTime(LocalDateTime.now());
                if (delivery.getOrder().getPayment() != null
                        && delivery.getOrder().getPayment().getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
                    paymentService.completeCashOnDeliveryPayment(delivery.getOrder().getPayment().getId());
                }
                break;
            case FAILED:
                delivery.getOrder().setStatus(com.example.fooddelivery.model.OrderStatus.CANCELLED);
                delivery.getOrder().setCancelledAt(LocalDateTime.now());
                delivery.getOrder().setCancellationReason("Delivery failed");
                if (delivery.getOrder().getPayment() != null) {
                    paymentService.cancelPayment(delivery.getOrder().getPayment().getId());
                }
                break;
        }

        delivery = deliveryRepository.save(delivery);
        log.info("Updated delivery {} status from {} to {}", deliveryId, previousStatus, newStatus);
        return convertToDto(delivery);
    }

    public List<DeliveryDto> getPartnerDeliveries(Long partnerId) {
        return deliveryRepository.findByDeliveryPartnerId(partnerId).stream()
                .map(this::convertToDto)
                .toList();
    }

    public List<DeliveryDto> getPartnerActiveDeliveries(Long partnerId) {
        List<DeliveryStatus> activeStatuses = List.of(
                DeliveryStatus.ASSIGNED,
                DeliveryStatus.PICKED_UP,
                DeliveryStatus.IN_TRANSIT,
                DeliveryStatus.ARRIVED
        );
        return deliveryRepository.findByDeliveryPartnerIdAndStatusIn(partnerId, activeStatuses).stream()
                .map(this::convertToDto)
                .toList();
    }

    private String generateOtp() {
        return String.format("%04d", new Random().nextInt(10000));
    }

    private boolean isValidTransition(DeliveryStatus from, DeliveryStatus to) {
        return switch (from) {
            case PENDING -> List.of(DeliveryStatus.ASSIGNED, DeliveryStatus.CANCELLED).contains(to);
            case ASSIGNED -> List.of(DeliveryStatus.PICKED_UP, DeliveryStatus.FAILED).contains(to);
            case PICKED_UP -> List.of(DeliveryStatus.IN_TRANSIT, DeliveryStatus.FAILED).contains(to);
            case IN_TRANSIT -> List.of(DeliveryStatus.ARRIVED, DeliveryStatus.FAILED).contains(to);
            case ARRIVED -> List.of(DeliveryStatus.DELIVERED, DeliveryStatus.FAILED).contains(to);
            case DELIVERED, FAILED, CANCELLED -> List.of().contains(to);
        };
    }

    private DeliveryDto convertToDto(Delivery delivery) {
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
}