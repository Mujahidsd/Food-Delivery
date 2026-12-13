package com.example.fooddelivery.producer;

import com.example.fooddelivery.dto.DeliveryDto;
import com.example.fooddelivery.dto.OrderDto;
import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.event.OrderEvent;
import com.example.fooddelivery.model.OrderStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

import java.util.concurrent.CompletableFuture;

@Component
@Slf4j
public class OrderEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Value("${app.kafka.topics.orders}")
    private String ordersTopic;

    @Value("${app.kafka.topics.payments}")
    private String paymentsTopic;

    @Value("${app.kafka.topics.deliveries}")
    private String deliveriesTopic;

    @Value("${app.kafka.topics.notifications}")
    private String notificationsTopic;

    public OrderEventProducer(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendOrderCreatedEvent(OrderDto order) {
        OrderEvent event = OrderEvent.orderCreated(order);
        sendEvent(ordersTopic, order.getOrderNumber(), event);
        sendEvent(notificationsTopic, "user_" + order.getUserId(), event);
    }

    public void sendOrderUpdatedEvent(OrderDto order, OrderStatus previousStatus, OrderStatus newStatus) {
        OrderEvent event = OrderEvent.orderUpdated(order, previousStatus, newStatus);
        sendEvent(ordersTopic, order.getOrderNumber(), event);
        sendEvent(notificationsTopic, "user_" + order.getUserId(), event);
        sendEvent(notificationsTopic, "restaurant_" + order.getRestaurantId(), event);
    }

    public void sendOrderCancelledEvent(OrderDto order, String reason) {
        OrderEvent event = OrderEvent.orderCancelled(order, reason);
        sendEvent(ordersTopic, order.getOrderNumber(), event);
        sendEvent(notificationsTopic, "user_" + order.getUserId(), event);
        sendEvent(notificationsTopic, "restaurant_" + order.getRestaurantId(), event);
    }

    public void sendPaymentProcessedEvent(PaymentDto payment, boolean success) {
        OrderEvent event = OrderEvent.paymentProcessed(payment, success);
        sendEvent(paymentsTopic, payment.getPaymentId(), event);
        sendEvent(notificationsTopic, "user_" + payment.getId(), event);
    }

    public void sendDeliveryAssignedEvent(DeliveryDto delivery) {
        OrderEvent event = OrderEvent.deliveryAssigned(delivery);
        sendEvent(deliveriesTopic, delivery.getId().toString(), event);
        sendEvent(notificationsTopic, "partner_" + delivery.getDeliveryPartnerId(), event);
    }

    private void sendEvent(String topic, String key, Object event) {
        CompletableFuture<SendResult<String, Object>> future = kafkaTemplate.send(topic, key, event);
        future.whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("Failed to send event to topic {}: {}", topic, ex.getMessage());
            } else {
                log.debug("Event sent to topic {} partition {} offset {}", topic,
                        result.getRecordMetadata().partition(), result.getRecordMetadata().offset());
            }
        });
    }
}