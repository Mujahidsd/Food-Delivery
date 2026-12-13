package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.DeliveryDto;
import com.example.fooddelivery.dto.OrderDto;
import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.model.OrderStatus;
import com.example.fooddelivery.model.PaymentStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final EmailService emailService;
    private final SmsService smsService;
    private final PushNotificationService pushNotificationService;

    @Async("notificationTaskExecutor")
    public void sendOrderConfirmationNotification(OrderDto order) {
        log.info("Sending order confirmation for order: {}", order.getOrderNumber());

        String subject = "Order Confirmed - " + order.getOrderNumber();
        String message = String.format(
                "Hi %s,\n\nYour order %s has been confirmed at %s.\nTotal: ₹%.2f\nEstimated delivery: %s\n\nThank you for ordering!",
                order.getUserName(),
                order.getOrderNumber(),
                order.getRestaurantName(),
                order.getTotalAmount(),
                order.getEstimatedDeliveryTime()
        );

        emailService.sendEmail(order.getUserId(), subject, message);
        smsService.sendSms(order.getUserId(), "Your order " + order.getOrderNumber() + " is confirmed. Total: ₹" + order.getTotalAmount());
        pushNotificationService.sendPushNotification(order.getUserId(), "Order Confirmed", "Your order " + order.getOrderNumber() + " has been confirmed!");
    }

    @Async("notificationTaskExecutor")
    public void sendOrderStatusUpdateNotification(OrderDto order, OrderStatus previousStatus, OrderStatus newStatus) {
        log.info("Sending order status update for order: {} from {} to {}", order.getOrderNumber(), previousStatus, newStatus);

        String subject = "Order Update - " + order.getOrderNumber();
        String message = String.format(
                "Hi %s,\n\nYour order %s status has been updated from %s to %s.\n\nTrack your order: %s",
                order.getUserName(),
                order.getOrderNumber(),
                previousStatus,
                newStatus,
                getTrackingUrl(order)
        );

        emailService.sendEmail(order.getUserId(), subject, message);
        smsService.sendSms(order.getUserId(), "Order " + order.getOrderNumber() + " status: " + newStatus);
        pushNotificationService.sendPushNotification(order.getUserId(), "Order Update", "Your order " + order.getOrderNumber() + " is now " + newStatus);
    }

    @Async("notificationTaskExecutor")
    public void sendOrderCancellationNotification(OrderDto order, String reason) {
        log.info("Sending order cancellation for order: {}", order.getOrderNumber());

        String subject = "Order Cancelled - " + order.getOrderNumber();
        String message = String.format(
                "Hi %s,\n\nYour order %s has been cancelled.\nReason: %s\n\nIf you have any questions, please contact support.",
                order.getUserName(),
                order.getOrderNumber(),
                reason
        );

        emailService.sendEmail(order.getUserId(), subject, message);
        smsService.sendSms(order.getUserId(), "Order " + order.getOrderNumber() + " cancelled. Reason: " + reason);
        pushNotificationService.sendPushNotification(order.getUserId(), "Order Cancelled", "Your order " + order.getOrderNumber() + " has been cancelled");
    }

    @Async("notificationTaskExecutor")
    public void sendPaymentSuccessNotification(PaymentDto payment) {
        log.info("Sending payment success notification for payment: {}", payment.getPaymentId());

        String subject = "Payment Successful - " + payment.getPaymentId();
        String message = String.format(
                "Your payment of ₹%.2f has been processed successfully.\nTransaction ID: %s",
                payment.getAmount(),
                payment.getTransactionId()
        );

        emailService.sendEmail(payment.getId(), subject, message);
        smsService.sendSms(payment.getId(), "Payment of ₹" + payment.getAmount() + " successful. Txn: " + payment.getTransactionId());
    }

    @Async("notificationTaskExecutor")
    public void sendPaymentFailureNotification(PaymentDto payment) {
        log.info("Sending payment failure notification for payment: {}", payment.getPaymentId());

        String subject = "Payment Failed - " + payment.getPaymentId();
        String message = String.format(
                "Your payment of ₹%.2f could not be processed.\nPlease try again or use a different payment method.",
                payment.getAmount()
        );

        emailService.sendEmail(payment.getId(), subject, message);
        smsService.sendSms(payment.getId(), "Payment of ₹" + payment.getAmount() + " failed. Please try again.");
    }

    @Async("notificationTaskExecutor")
    public void sendDeliveryAssignedNotification(DeliveryDto delivery) {
        log.info("Sending delivery assigned notification for delivery: {}", delivery.getId());

        if (delivery.getDeliveryPartnerId() != null) {
            String subject = "New Delivery Assignment";
            String message = String.format(
                    "You have been assigned a new delivery.\nPickup: %s\nDrop-off: %s\nDistance: %.2f km",
                    delivery.getPickupLatitude() + ", " + delivery.getPickupLongitude(),
                    delivery.getDropoffLatitude() + ", " + delivery.getDropoffLongitude(),
                    delivery.getDistanceKm()
            );

            emailService.sendEmail(delivery.getDeliveryPartnerId(), subject, message);
            smsService.sendSms(delivery.getDeliveryPartnerId(), "New delivery assigned. Check app for details.");
            pushNotificationService.sendPushNotification(delivery.getDeliveryPartnerId(), "New Delivery", "You have a new delivery assignment!");
        }
    }

    private String getTrackingUrl(OrderDto order) {
        return "https://app.fooddelivery.com/track/" + order.getOrderNumber();
    }
}