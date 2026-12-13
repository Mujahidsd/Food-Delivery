package com.example.fooddelivery.dto;

import lombok.*;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RestaurantDto implements Serializable {

    private Long id;
    private String name;
    private String description;
    private String imageUrl;
    private String cuisineType;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String phoneNumber;
    private String email;
    private LocalTime openingTime;
    private LocalTime closingTime;
    private Double deliveryRadiusKm;
    private BigDecimal minimumOrderAmount;
    private BigDecimal deliveryFee;
    private BigDecimal averageRating;
    private Integer totalReviews;
    private Boolean isActive;
    private Boolean isOpen;
    private Boolean isOpenNow;
    private List<MenuItemDto> menuItems;
}