package com.example.fooddelivery.event;

import com.example.fooddelivery.dto.PaymentDto;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentProcessedEvent {
    private String eventId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private Long restaurantId;
    private EventType eventType;
    private LocalDateTime timestamp;
    private Integer version;
    private PaymentDto payment;
    private boolean success;

    public static PaymentProcessedEvent from(OrderEvent orderEvent) {
        return PaymentProcessedEvent.builder()
                .eventId(orderEvent.getEventId())
                .orderId(orderEvent.getOrderId())
                .orderNumber(orderEvent.getOrderNumber())
                .userId(orderEvent.getUserId())
                .restaurantId(orderEvent.getRestaurantId())
                .eventType(orderEvent.getEventType())
                .timestamp(orderEvent.getTimestamp())
                .version(orderEvent.getVersion())
                .payment(orderEvent.getPayment())
                .success(orderEvent.isSuccess())
                .build();
    }
}