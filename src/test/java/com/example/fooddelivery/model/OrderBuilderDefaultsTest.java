package com.example.fooddelivery.model;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class OrderBuilderDefaultsTest {

    @Test
    void recalculatesTotalsWhenDiscountIsOmittedFromBuilder() {
        Order order = Order.builder()
                .deliveryFee(new BigDecimal("29.00"))
                .taxAmount(new BigDecimal("12.00"))
                .build();

        OrderItem item = OrderItem.builder()
                .quantity(1)
                .unitPrice(new BigDecimal("240.00"))
                .build();
        item.calculateTotalPrice();

        order.addItem(item);

        assertEquals(new BigDecimal("281.00"), order.getTotalAmount());
    }
}
