package com.example.fooddelivery.repository;

import com.example.fooddelivery.model.Delivery;
import com.example.fooddelivery.model.DeliveryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    Optional<Delivery> findByOrderId(Long orderId);

    List<Delivery> findByDeliveryPartnerId(Long deliveryPartnerId);

    List<Delivery> findByStatus(DeliveryStatus status);

    @Query("SELECT d FROM Delivery d WHERE d.deliveryPartner.id = :partnerId AND d.status IN :statuses ORDER BY d.createdAt ASC")
    List<Delivery> findByDeliveryPartnerIdAndStatusIn(@Param("partnerId") Long partnerId, @Param("statuses") List<DeliveryStatus> statuses);

    @Query("SELECT d FROM Delivery d WHERE d.status = :status AND d.createdAt < :cutoffTime")
    List<Delivery> findStaleDeliveries(@Param("status") DeliveryStatus status, @Param("cutoffTime") java.time.LocalDateTime cutoffTime);
}