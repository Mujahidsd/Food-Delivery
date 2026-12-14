package com.example.fooddelivery.dto;

import com.example.fooddelivery.model.PaymentMethod;
import com.example.fooddelivery.model.PaymentStatus;
import lombok.*;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentDto implements Serializable {

    private Long id;
    private String paymentId;
    private PaymentMethod paymentMethod;
    private BigDecimal amount;
    private BigDecimal refundedAmount;
    private String currency;
    private PaymentStatus status;
    private String transactionId;
    private LocalDateTime processedAt;
    private LocalDateTime createdAt;
}