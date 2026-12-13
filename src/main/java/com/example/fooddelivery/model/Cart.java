package com.example.fooddelivery.model;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cart {

    private String cartId;
    private Long userId;
    private Long restaurantId;
    @Builder.Default
    private Map<Long, CartItem> items = new HashMap<>();
    private BigDecimal subtotal = BigDecimal.ZERO;
    private BigDecimal deliveryFee = BigDecimal.ZERO;
    private BigDecimal taxAmount = BigDecimal.ZERO;
    private BigDecimal discountAmount = BigDecimal.ZERO;
    private BigDecimal totalAmount = BigDecimal.ZERO;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer version = 0;

    public static Cart createNew(Long userId) {
        return Cart.builder()
                .cartId(UUID.randomUUID().toString())
                .userId(userId)
                .items(new HashMap<>())
                .subtotal(BigDecimal.ZERO)
                .deliveryFee(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .discountAmount(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .version(0)
                .build();
    }

    public void addItem(CartItem item) {
        items.put(item.getMenuItemId(), item);
        recalculate();
        version++;
    }

    public void removeItem(Long menuItemId) {
        items.remove(menuItemId);
        recalculate();
        version++;
    }

    public void updateQuantity(Long menuItemId, Integer quantity) {
        CartItem item = items.get(menuItemId);
        if (item != null) {
            if (quantity <= 0) {
                items.remove(menuItemId);
            } else {
                item.setQuantity(quantity);
                item.calculateTotalPrice();
            }
            recalculate();
            version++;
        }
    }

    public void clear() {
        items.clear();
        recalculate();
        version++;
    }

    public void setRestaurantId(Long restaurantId) {
        this.restaurantId = restaurantId;
    }

    private void recalculate() {
        this.subtotal = items.values().stream()
                .map(CartItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        this.totalAmount = this.subtotal.add(this.deliveryFee).add(this.taxAmount).subtract(this.discountAmount);
        this.updatedAt = LocalDateTime.now();
    }

    public int getTotalItems() {
        return items.values().stream()
                .mapToInt(CartItem::getQuantity)
                .sum();
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }
}