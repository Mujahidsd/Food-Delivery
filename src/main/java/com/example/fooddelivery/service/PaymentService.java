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
                .status(PaymentStatus.PROCESSING)
                .build();

        return paymentRepository.save(payment);
    }

    @Transactional
    public PaymentDto processPayment(Long paymentId, boolean success, String transactionId, String gatewayResponse) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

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

        log.info("Payment {} processed: {}", paymentId, success ? "SUCCESS" : "FAILED");
        return paymentDto;
    }

    @Transactional
    public void refundPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new IllegalStateException("Cannot refund payment in status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setProcessedAt(LocalDateTime.now());
        payment.getOrder().setPaymentStatus(PaymentStatus.REFUNDED);
        paymentRepository.save(payment);

        log.info("Refunded payment: {}", paymentId);
    }

    @Transactional
    public void partialRefund(Long paymentId, java.math.BigDecimal amount) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new IllegalStateException("Cannot partially refund payment in status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.PARTIALLY_REFUNDED);
        payment.getOrder().setPaymentStatus(PaymentStatus.PARTIALLY_REFUNDED);
        paymentRepository.save(payment);

        log.info("Partially refunded payment: {} amount: {}", paymentId, amount);
    }

    private PaymentDto convertToDto(Payment payment) {
        return PaymentDto.builder()
                .id(payment.getId())
                .paymentId(payment.getPaymentId())
                .paymentMethod(payment.getPaymentMethod())
                .amount(payment.getAmount())
                .currency(payment.getCurrency())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .processedAt(payment.getProcessedAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}