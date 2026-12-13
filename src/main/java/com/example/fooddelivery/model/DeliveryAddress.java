package com.example.fooddelivery.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeliveryAddress {

    @Column(name = "delivery_address_line1")
    private String addressLine1;

    @Column(name = "delivery_address_line2")
    private String addressLine2;

    @Column(name = "delivery_city")
    private String city;

    @Column(name = "delivery_state")
    private String state;

    @Column(name = "delivery_postal_code")
    private String postalCode;

    @Column(name = "delivery_country")
    private String country;

    @Column(name = "delivery_latitude")
    private Double latitude;

    @Column(name = "delivery_longitude")
    private Double longitude;

    @Column(name = "delivery_contact_name")
    private String contactName;

    @Column(name = "delivery_contact_phone")
    private String contactPhone;
}