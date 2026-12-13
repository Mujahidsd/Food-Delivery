package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.ApiResponse;
import com.example.fooddelivery.dto.PaymentDto;
import com.example.fooddelivery.model.PaymentStatus;
import com.example.fooddelivery.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/{paymentId}/process")
    public ResponseEntity<ApiResponse<PaymentDto>> processPayment(
            @PathVariable Long paymentId,
            @RequestParam boolean success,
            @RequestParam(required = false) String transactionId,
            @RequestParam(required = false) String gatewayResponse) {
        PaymentDto payment = paymentService.processPayment(paymentId, success, transactionId, gatewayResponse);
        return ResponseEntity.ok(ApiResponse.success("Payment processed", payment));
    }

    @PostMapping("/{paymentId}/refund")
    public ResponseEntity<ApiResponse<Void>> refundPayment(@PathVariable Long paymentId) {
        paymentService.refundPayment(paymentId);
        return ResponseEntity.ok(ApiResponse.success("Payment refunded", null));
    }

    @PostMapping("/{paymentId}/partial-refund")
    public ResponseEntity<ApiResponse<Void>> partialRefund(
            @PathVariable Long paymentId,
            @RequestParam java.math.BigDecimal amount) {
        paymentService.partialRefund(paymentId, amount);
        return ResponseEntity.ok(ApiResponse.success("Partial refund processed", null));
    }
}