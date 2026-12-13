package com.example.fooddelivery.event;

import com.example.fooddelivery.dto.DeliveryDto;
import com.example.fooddelivery.dto.OrderDto;
import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.model.OrderStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderEvent {

    private String eventId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private Long restaurantId;
    private EventType eventType;
    private LocalDateTime timestamp;
    private Integer version;
    
    // For ORDER_CREATED, ORDER_UPDATED, ORDER_CANCELLED
    private OrderDto order;
    private OrderStatus previousStatus;
    private OrderStatus newStatus;
    private String cancellationReason;
    
    // For PAYMENT_PROCESSED, PAYMENT_FAILED
    private PaymentDto payment;
    private boolean success;
    
    // For DELIVERY_ASSIGNED
    private DeliveryDto delivery;

    public static OrderEvent orderCreated(OrderDto order) {
        return OrderEvent.builder()
                .eventId(java.util.UUID.randomUUID().toString())
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUserId())
                .restaurantId(order.getRestaurantId())
                .eventType(EventType.ORDER_CREATED)
                .timestamp(LocalDateTime.now())
                .version(1)
                .order(order)
                .build();
    }

    public static OrderEvent orderUpdated(OrderDto order, OrderStatus previousStatus, OrderStatus newStatus) {
        return OrderEvent.builder()
                .eventId(java.util.UUID.randomUUID().toString())
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUserId())
                .restaurantId(order.getRestaurantId())
                .eventType(EventType.valueOf("ORDER_" + newStatus.name()))
                .timestamp(LocalDateTime.now())
                .version(1)
                .order(order)
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .build();
    }

    public static OrderEvent orderCancelled(OrderDto order, String reason) {
        return OrderEvent.builder()
                .eventId(java.util.UUID.randomUUID().toString())
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUserId())
                .restaurantId(order.getRestaurantId())
                .eventType(EventType.ORDER_CANCELLED)
                .timestamp(LocalDateTime.now())
                .version(1)
                .order(order)
                .cancellationReason(reason)
                .build();
    }

    public static OrderEvent paymentProcessed(PaymentDto payment, boolean success) {
        return OrderEvent.builder()
                .eventId(java.util.UUID.randomUUID().toString())
                .orderId(payment.getId())
                .orderNumber("")
                .userId(0L)
                .restaurantId(0L)
                .eventType(success ? EventType.PAYMENT_PROCESSED : EventType.PAYMENT_FAILED)
                .timestamp(LocalDateTime.now())
                .version(1)
                .payment(payment)
                .success(success)
                .build();
    }

    public static OrderEvent deliveryAssigned(DeliveryDto delivery) {
        return OrderEvent.builder()
                .eventId(java.util.UUID.randomUUID().toString())
                .orderId(delivery.getId())
                .orderNumber("")
                .userId(0L)
                .restaurantId(0L)
                .eventType(EventType.DELIVERY_ASSIGNED)
                .timestamp(LocalDateTime.now())
                .version(1)
                .delivery(delivery)
                .build();
    }
}