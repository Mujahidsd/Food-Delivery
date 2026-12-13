package com.example.fooddelivery.event;

import com.example.fooddelivery.dto.OrderDto;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderCreatedEvent {
    private String eventId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private Long restaurantId;
    private EventType eventType = EventType.ORDER_CREATED;
    private LocalDateTime timestamp;
    private Integer version;
    private OrderDto order;

    public static OrderCreatedEvent from(OrderEvent orderEvent) {
        return OrderCreatedEvent.builder()
                .eventId(orderEvent.getEventId())
                .orderId(orderEvent.getOrderId())
                .orderNumber(orderEvent.getOrderNumber())
                .userId(orderEvent.getUserId())
                .restaurantId(orderEvent.getRestaurantId())
                .eventType(orderEvent.getEventType())
                .timestamp(orderEvent.getTimestamp())
                .version(orderEvent.getVersion())
                .order(orderEvent.getOrder())
                .build();
    }
}