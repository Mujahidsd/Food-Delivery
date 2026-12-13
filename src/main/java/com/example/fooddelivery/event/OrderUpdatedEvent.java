package com.example.fooddelivery.event;

import com.example.fooddelivery.dto.OrderDto;
import com.example.fooddelivery.model.OrderStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderUpdatedEvent {
    private String eventId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private Long restaurantId;
    private EventType eventType;
    private LocalDateTime timestamp;
    private Integer version;
    private OrderDto order;
    private OrderStatus previousStatus;
    private OrderStatus newStatus;

    public static OrderUpdatedEvent from(OrderEvent orderEvent) {
        return OrderUpdatedEvent.builder()
                .eventId(orderEvent.getEventId())
                .orderId(orderEvent.getOrderId())
                .orderNumber(orderEvent.getOrderNumber())
                .userId(orderEvent.getUserId())
                .restaurantId(orderEvent.getRestaurantId())
                .eventType(orderEvent.getEventType())
                .timestamp(orderEvent.getTimestamp())
                .version(orderEvent.getVersion())
                .order(orderEvent.getOrder())
                .previousStatus(orderEvent.getPreviousStatus())
                .newStatus(orderEvent.getNewStatus())
                .build();
    }
}