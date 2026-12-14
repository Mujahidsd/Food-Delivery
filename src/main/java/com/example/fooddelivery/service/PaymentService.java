package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.event.OrderEvent;
import com.example.fooddelivery.model.Order;
import com.example.fooddelivery.model.Payment;
import com.example.fooddelivery.model.PaymentMethod;
import com.example.fooddelivery.model.PaymentStatus;
import com.example.fooddelivery.producer.OrderEventProducer;
import com.example.fooddelivery.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderEventProducer orderEventProducer;

    public Payment createPayment(Order order, PaymentMethod paymentMethod) {
        Payment payment = Payment.builder()
                .order(order)
                .paymentId("PAY-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase())
                .paymentMethod(paymentMethod)
                .amount(order.getTotalAmount())
                .currency("INR")
                .status(paymentMethod == PaymentMethod.CASH_ON_DELIVERY
                        ? PaymentStatus.PENDING : PaymentStatus.PROCESSING)
                .build();

        return paymentRepository.save(payment);
    }

    @Transactional
    public PaymentDto processPayment(Long paymentId, boolean success, String transactionId, String gatewayResponse) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (payment.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            throw new IllegalStateException("Cash on delivery is settled when the delivery is completed");
        }
        if (payment.getStatus() != PaymentStatus.PENDING && payment.getStatus() != PaymentStatus.PROCESSING) {
            throw new IllegalStateException("Cannot process payment in status: " + payment.getStatus());
        }

        return recordPaymentResult(payment, success, transactionId, gatewayResponse);
    }

    @Transactional
    public PaymentDto completeCashOnDeliveryPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (payment.getPaymentMethod() != PaymentMethod.CASH_ON_DELIVERY
                || payment.getStatus() != PaymentStatus.PENDING) {
            throw new IllegalStateException("Cash-on-delivery payment is not awaiting collection");
        }

        return recordPaymentResult(payment, true, null, "Cash collected on delivery");
    }

    private PaymentDto recordPaymentResult(
            Payment payment, boolean success, String transactionId, String gatewayResponse) {
        if (success) {
            payment.setStatus(PaymentStatus.COMPLETED);
            payment.setTransactionId(transactionId);
            payment.setProcessedAt(LocalDateTime.now());
            payment.getOrder().setPaymentStatus(PaymentStatus.COMPLETED);
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason(gatewayResponse);
            payment.getOrder().setPaymentStatus(PaymentStatus.FAILED);
        }

        payment.setGatewayResponse(gatewayResponse);
        payment = paymentRepository.save(payment);

        PaymentDto paymentDto = convertToDto(payment);
        orderEventProducer.sendPaymentProcessedEvent(paymentDto, success);

        log.info("Payment {} processed: {}", payment.getId(), success ? "SUCCESS" : "FAILED");
        return paymentDto;
    }

    @Transactional
    public PaymentDto refundPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.COMPLETED
                && payment.getStatus() != PaymentStatus.PARTIALLY_REFUNDED) {
            throw new IllegalStateException("Cannot refund payment in status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setRefundedAmount(payment.getAmount());
        payment.setProcessedAt(LocalDateTime.now());
        payment.getOrder().setPaymentStatus(PaymentStatus.REFUNDED);
        payment = paymentRepository.save(payment);

        log.info("Refunded payment: {}", paymentId);
        return convertToDto(payment);
    }

    @Transactional
    public void cancelPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (payment.getStatus() == PaymentStatus.CANCELLED || payment.getStatus() == PaymentStatus.REFUNDED) {
            return;
        }
        if (payment.getStatus() == PaymentStatus.COMPLETED
                || payment.getStatus() == PaymentStatus.PARTIALLY_REFUNDED) {
            refundPayment(paymentId);
            return;
        }
        if (payment.getStatus() == PaymentStatus.FAILED) {
            return;
        }

        payment.setStatus(PaymentStatus.CANCELLED);
        payment.getOrder().setPaymentStatus(PaymentStatus.CANCELLED);
        paymentRepository.save(payment);
    }

    @Transactional
    public PaymentDto partialRefund(Long paymentId, BigDecimal amount) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Refund amount must be greater than zero");
        }
        if (payment.getStatus() != PaymentStatus.COMPLETED
                && payment.getStatus() != PaymentStatus.PARTIALLY_REFUNDED) {
            throw new IllegalStateException("Cannot partially refund payment in status: " + payment.getStatus());
        }
        BigDecimal refundedAmount = payment.getRefundedAmount() == null
                ? BigDecimal.ZERO : payment.getRefundedAmount();
        BigDecimal nextRefundedAmount = refundedAmount.add(amount);
        if (nextRefundedAmount.compareTo(payment.getAmount()) > 0) {
            throw new IllegalArgumentException("Refund amount exceeds the remaining payment balance");
        }

        payment.setRefundedAmount(nextRefundedAmount);
        PaymentStatus refundStatus = nextRefundedAmount.compareTo(payment.getAmount()) == 0
                ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED;
        payment.setStatus(refundStatus);
        payment.getOrder().setPaymentStatus(refundStatus);
        paymentRepository.save(payment);

        log.info("Partially refunded payment: {} amount: {}", paymentId, amount);
        return convertToDto(payment);
    }

    private PaymentDto convertToDto(Payment payment) {
        return PaymentDto.builder()
                .id(payment.getId())
                .paymentId(payment.getPaymentId())
                .paymentMethod(payment.getPaymentMethod())
                .amount(payment.getAmount())
                .refundedAmount(payment.getRefundedAmount() == null ? java.math.BigDecimal.ZERO : payment.getRefundedAmount())
                .currency(payment.getCurrency())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .processedAt(payment.getProcessedAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}