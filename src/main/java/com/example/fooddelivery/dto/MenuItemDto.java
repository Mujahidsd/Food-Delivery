package com.example.fooddelivery.dto;

import lombok.*;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MenuItemDto implements Serializable {

    private Long id;
    private Long restaurantId;
    private String name;
    private String description;
    private String imageUrl;
    private String category;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private BigDecimal discountPercentage;
    private Boolean isVegetarian;
    private Boolean isVegan;
    private Boolean isSpicy;
    private Boolean isAvailable;
    private Integer preparationTimeMinutes;
    private Integer calories;
    private Integer sortOrder;
}