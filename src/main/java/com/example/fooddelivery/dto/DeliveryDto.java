package com.example.fooddelivery.dto;

import com.example.fooddelivery.model.DeliveryStatus;
import lombok.*;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeliveryDto implements Serializable {

    private Long id;
    private Long deliveryPartnerId;
    private String deliveryPartnerName;
    private DeliveryStatus status;
    private Double pickupLatitude;
    private Double pickupLongitude;
    private Double dropoffLatitude;
    private Double dropoffLongitude;
    private Double distanceKm;
    private Integer estimatedDurationMinutes;
    private Integer actualDurationMinutes;
    private LocalDateTime pickedUpAt;
    private LocalDateTime deliveredAt;
    private String trackingUrl;
    private String otp;
    private LocalDateTime createdAt;
}