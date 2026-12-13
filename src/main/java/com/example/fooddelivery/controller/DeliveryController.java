package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.ApiResponse;
import com.example.fooddelivery.dto.DeliveryDto;
import com.example.fooddelivery.model.DeliveryStatus;
import com.example.fooddelivery.service.DeliveryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/deliveries")
@RequiredArgsConstructor
public class DeliveryController {

    private final DeliveryService deliveryService;

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<ApiResponse<List<DeliveryDto>>> getPartnerDeliveries(@PathVariable Long partnerId) {
        List<DeliveryDto> deliveries = deliveryService.getPartnerDeliveries(partnerId);
        return ResponseEntity.ok(ApiResponse.success(deliveries));
    }

    @GetMapping("/partner/{partnerId}/active")
    public ResponseEntity<ApiResponse<List<DeliveryDto>>> getPartnerActiveDeliveries(@PathVariable Long partnerId) {
        List<DeliveryDto> deliveries = deliveryService.getPartnerActiveDeliveries(partnerId);
        return ResponseEntity.ok(ApiResponse.success(deliveries));
    }

    @PostMapping("/{deliveryId}/assign/{partnerId}")
    public ResponseEntity<ApiResponse<DeliveryDto>> assignDeliveryPartner(
            @PathVariable Long deliveryId,
            @PathVariable Long partnerId) {
        DeliveryDto delivery = deliveryService.assignDeliveryPartner(deliveryId, partnerId);
        return ResponseEntity.ok(ApiResponse.success("Delivery assigned", delivery));
    }

    @PutMapping("/{deliveryId}/status")
    public ResponseEntity<ApiResponse<DeliveryDto>> updateDeliveryStatus(
            @PathVariable Long deliveryId,
            @RequestParam DeliveryStatus status) {
        DeliveryDto delivery = deliveryService.updateDeliveryStatus(deliveryId, status);
        return ResponseEntity.ok(ApiResponse.success("Delivery status updated", delivery));
    }
}