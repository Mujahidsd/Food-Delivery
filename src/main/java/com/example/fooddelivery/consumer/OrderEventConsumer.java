package com.example.fooddelivery.consumer;

import com.example.fooddelivery.event.EventType;
import com.example.fooddelivery.event.OrderEvent;
import com.example.fooddelivery.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "${app.kafka.topics.orders}", groupId = "${spring.kafka.consumer.group-id}")
    public void consumeOrderEvent(@Payload OrderEvent event) {
        log.info("Received order event: {} for order {}", event.getEventType(), event.getOrderNumber());

        try {
            switch (event.getEventType()) {
                case ORDER_CREATED -> handleOrderCreated(event);
                case ORDER_CONFIRMED, ORDER_PREPARING, ORDER_READY_FOR_PICKUP,
                        ORDER_OUT_FOR_DELIVERY, ORDER_DELIVERED -> handleOrderUpdated(event);
                case ORDER_CANCELLED -> handleOrderCancelled(event);
                default -> log.warn("Unknown order event type: {}", event.getEventType());
            }
        } catch (Exception e) {
            log.error("Error processing order event: {}", e.getMessage(), e);
            throw e;
        }
    }

    @KafkaListener(topics = "${app.kafka.topics.payments}", groupId = "${spring.kafka.consumer.group-id}")
    public void consumePaymentEvent(@Payload OrderEvent event) {
        log.info("Received payment event: {} for payment {}", event.getEventType(), event.getPayment().getPaymentId());

        try {
            if (event.isSuccess()) {
                notificationService.sendPaymentSuccessNotification(event.getPayment());
            } else {
                notificationService.sendPaymentFailureNotification(event.getPayment());
            }
        } catch (Exception e) {
            log.error("Error processing payment event: {}", e.getMessage(), e);
            throw e;
        }
    }

    @KafkaListener(topics = "${app.kafka.topics.deliveries}", groupId = "${spring.kafka.consumer.group-id}")
    public void consumeDeliveryEvent(@Payload OrderEvent event) {
        log.info("Received delivery event: {} for delivery {}", event.getEventType(), event.getDelivery().getId());

        try {
            notificationService.sendDeliveryAssignedNotification(event.getDelivery());
        } catch (Exception e) {
            log.error("Error processing delivery event: {}", e.getMessage(), e);
            throw e;
        }
    }

    @KafkaListener(topics = "${app.kafka.topics.notifications}", groupId = "${spring.kafka.consumer.group-id}")
    public void consumeNotificationEvent(@Payload Object event) {
        log.debug("Received notification event: {}", event.getClass().getSimpleName());
    }

    private void handleOrderCreated(OrderEvent event) {
        notificationService.sendOrderConfirmationNotification(event.getOrder());
    }

    private void handleOrderUpdated(OrderEvent event) {
        notificationService.sendOrderStatusUpdateNotification(event.getOrder(), event.getPreviousStatus(), event.getNewStatus());
    }

    private void handleOrderCancelled(OrderEvent event) {
        notificationService.sendOrderCancellationNotification(event.getOrder(), event.getCancellationReason());
    }
}