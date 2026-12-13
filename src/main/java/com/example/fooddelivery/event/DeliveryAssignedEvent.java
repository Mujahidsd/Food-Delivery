package com.example.fooddelivery.event;

import com.example.fooddelivery.dto.DeliveryDto;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeliveryAssignedEvent {
    private String eventId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private Long restaurantId;
    private EventType eventType = EventType.DELIVERY_ASSIGNED;
    private LocalDateTime timestamp;
    private Integer version;
    private DeliveryDto delivery;

    public static DeliveryAssignedEvent from(OrderEvent orderEvent) {
        return DeliveryAssignedEvent.builder()
                .eventId(orderEvent.getEventId())
                .orderId(orderEvent.getOrderId())
                .orderNumber(orderEvent.getOrderNumber())
                .userId(orderEvent.getUserId())
                .restaurantId(orderEvent.getRestaurantId())
                .eventType(orderEvent.getEventType())
                .timestamp(orderEvent.getTimestamp())
                .version(orderEvent.getVersion())
                .delivery(orderEvent.getDelivery())
                .build();
    }
}