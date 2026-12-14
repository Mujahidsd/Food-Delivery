package com.example.fooddelivery.model;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CartRedisSerializationTest {

    private final Jackson2JsonRedisSerializer<Cart> serializer =
            new Jackson2JsonRedisSerializer<>(new ObjectMapper().registerModule(new JavaTimeModule()), Cart.class);

    @Test
    void roundTripsCartItemsWithConcreteTypes() {
        Cart cart = Cart.createNew(2L);
        CartItem item = CartItem.builder()
                .menuItemId(1L)
                .name("Butter Chicken")
                .quantity(2)
                .unitPrice(new BigDecimal("280.00"))
                .build();
        item.calculateTotalPrice();
        cart.addItem(item);

        Cart restored = serializer.deserialize(serializer.serialize(cart));

        assertEquals(2, restored.getItems().get(1L).getQuantity());
        assertEquals("Butter Chicken", restored.getItems().get(1L).getName());
    }

    @Test
    void ignoresLegacyComputedEmptyProperty() {
        String oldCartJson = "{\"cartId\":\"test\",\"userId\":2,\"items\":{},\"empty\":true}";

        Cart restored = serializer.deserialize(oldCartJson.getBytes(StandardCharsets.UTF_8));
        String serialized = new String(serializer.serialize(restored), StandardCharsets.UTF_8);

        assertTrue(restored.isEmpty());
        assertFalse(serialized.contains("\"empty\""));
    }
}
