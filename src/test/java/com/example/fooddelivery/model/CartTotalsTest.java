package com.example.fooddelivery.model;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CartTotalsTest {

    @Test
    void includesFivePercentTaxInCartTotals() {
        Cart cart = Cart.createNew(2L);
        CartItem item = CartItem.builder()
                .menuItemId(1L)
                .quantity(1)
                .unitPrice(new BigDecimal("240.00"))
                .build();
        item.calculateTotalPrice();

        cart.addItem(item);

        assertEquals(new BigDecimal("12.00"), cart.getTaxAmount());
        assertEquals(new BigDecimal("252.00"), cart.getTotalAmount());
    }
}
