package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.model.Order;
import com.example.fooddelivery.model.Payment;
import com.example.fooddelivery.model.PaymentMethod;
import com.example.fooddelivery.model.PaymentStatus;
import com.example.fooddelivery.producer.OrderEventProducer;
import com.example.fooddelivery.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private OrderEventProducer orderEventProducer;

    @InjectMocks
    private PaymentService paymentService;

    @Test
    void createsCashOnDeliveryPaymentAsPending() {
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Order order = Order.builder()
                .totalAmount(new BigDecimal("100.00"))
                .build();

        Payment payment = paymentService.createPayment(order, PaymentMethod.CASH_ON_DELIVERY);

        assertEquals(PaymentStatus.PENDING, payment.getStatus());
        assertEquals(BigDecimal.ZERO, payment.getRefundedAmount());
    }

    @Test
    void completesOnlinePaymentAndUpdatesOrder() {
        Payment payment = payment(PaymentStatus.PROCESSING, PaymentMethod.CREDIT_CARD);
        when(paymentRepository.findById(7L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDto result = paymentService.processPayment(7L, true, "TEST-TXN-1", "approved");

        assertEquals(PaymentStatus.COMPLETED, result.getStatus());
        assertEquals("TEST-TXN-1", result.getTransactionId());
        assertEquals(PaymentStatus.COMPLETED, payment.getOrder().getPaymentStatus());
        verify(orderEventProducer).sendPaymentProcessedEvent(any(PaymentDto.class), eq(true));
    }

    @Test
    void rejectsGatewayProcessingForCashOnDelivery() {
        Payment payment = payment(PaymentStatus.PENDING, PaymentMethod.CASH_ON_DELIVERY);
        when(paymentRepository.findById(7L)).thenReturn(Optional.of(payment));

        assertThrows(IllegalStateException.class,
                () -> paymentService.processPayment(7L, true, null, null));
    }

    @Test
    void completesCashOnDeliveryOnlyWhenDeliveryIsCompleted() {
        Payment payment = payment(PaymentStatus.PENDING, PaymentMethod.CASH_ON_DELIVERY);
        when(paymentRepository.findById(7L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDto result = paymentService.completeCashOnDeliveryPayment(7L);

        assertEquals(PaymentStatus.COMPLETED, result.getStatus());
        assertEquals(PaymentStatus.COMPLETED, payment.getOrder().getPaymentStatus());
    }

    @Test
    void accumulatesPartialRefundsAndReturnsTheRefundedTotal() {
        Payment payment = payment(PaymentStatus.COMPLETED, PaymentMethod.CREDIT_CARD);
        when(paymentRepository.findById(7L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDto firstRefund = paymentService.partialRefund(7L, new BigDecimal("25.00"));
        PaymentDto finalRefund = paymentService.partialRefund(7L, new BigDecimal("75.00"));

        assertEquals(PaymentStatus.PARTIALLY_REFUNDED, firstRefund.getStatus());
        assertEquals(new BigDecimal("25.00"), firstRefund.getRefundedAmount());
        assertEquals(PaymentStatus.REFUNDED, finalRefund.getStatus());
        assertEquals(new BigDecimal("100.00"), finalRefund.getRefundedAmount());
        assertEquals(PaymentStatus.REFUNDED, payment.getOrder().getPaymentStatus());
    }

    @Test
    void rejectsRefundAmountsOutsideTheRemainingBalance() {
        Payment payment = payment(PaymentStatus.COMPLETED, PaymentMethod.CREDIT_CARD);
        when(paymentRepository.findById(7L)).thenReturn(Optional.of(payment));

        assertThrows(IllegalArgumentException.class,
                () -> paymentService.partialRefund(7L, BigDecimal.ZERO));
        assertThrows(IllegalArgumentException.class,
                () -> paymentService.partialRefund(7L, new BigDecimal("100.01")));
        assertEquals(BigDecimal.ZERO, payment.getRefundedAmount());
    }

    @Test
    void cancelsUnsettledPaymentAndRefundsCompletedPayment() {
        Payment pending = payment(PaymentStatus.PENDING, PaymentMethod.CASH_ON_DELIVERY);
        when(paymentRepository.findById(7L)).thenReturn(Optional.of(pending));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        paymentService.cancelPayment(7L);

        assertEquals(PaymentStatus.CANCELLED, pending.getStatus());
        assertEquals(PaymentStatus.CANCELLED, pending.getOrder().getPaymentStatus());

        Payment completed = payment(PaymentStatus.COMPLETED, PaymentMethod.CREDIT_CARD);
        when(paymentRepository.findById(8L)).thenReturn(Optional.of(completed));
        paymentService.cancelPayment(8L);

        assertEquals(PaymentStatus.REFUNDED, completed.getStatus());
        assertEquals(completed.getAmount(), completed.getRefundedAmount());
        assertEquals(PaymentStatus.REFUNDED, completed.getOrder().getPaymentStatus());
    }

    private Payment payment(PaymentStatus status, PaymentMethod method) {
        Order order = Order.builder()
                .id(20L)
                .totalAmount(new BigDecimal("100.00"))
                .paymentStatus(status)
                .build();
        Payment payment = Payment.builder()
                .id(7L)
                .order(order)
                .paymentMethod(method)
                .amount(new BigDecimal("100.00"))
                .refundedAmount(BigDecimal.ZERO)
                .status(status)
                .build();
        order.setPayment(payment);
        return payment;
    }
}
