package com.example.fooddelivery.controller;

import com.example.fooddelivery.model.DeliveryStatus;
import com.example.fooddelivery.model.OrderStatus;
import com.example.fooddelivery.service.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.mockito.Mockito.mock;

class ApiRouteContractTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        RestaurantService restaurantService = mock(RestaurantService.class);
        CartService cartService = mock(CartService.class);
        OrderService orderService = mock(OrderService.class);
        PaymentService paymentService = mock(PaymentService.class);
        DeliveryService deliveryService = mock(DeliveryService.class);
        ObjectMapper objectMapper = new ObjectMapper()
                .registerModule(new JavaTimeModule())
                .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        mockMvc = org.springframework.test.web.servlet.setup.MockMvcBuilders
                .standaloneSetup(
                        new RestaurantController(restaurantService),
                        new CartController(cartService),
                        new OrderController(orderService),
                        new PaymentController(paymentService),
                        new DeliveryController(deliveryService))
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();
    }

    @Test
    void mapsRestaurantAndMenuRoutes() throws Exception {
        assertSuccess(mockMvc.perform(get("/restaurants")));
        assertSuccess(mockMvc.perform(get("/restaurants/1")));
        assertSuccess(mockMvc.perform(get("/restaurants/city/Bangalore")));
        assertSuccess(mockMvc.perform(get("/restaurants/search").param("q", "Spice")));
        assertSuccess(mockMvc.perform(get("/restaurants/cuisine/North%20Indian")));
        assertSuccess(mockMvc.perform(get("/restaurants/1/menu")));
        assertSuccess(mockMvc.perform(get("/restaurants/1/categories")));
        assertSuccess(mockMvc.perform(get("/restaurants/1/menu/category/Main%20Course")));
        assertSuccess(mockMvc.perform(get("/restaurants/menu-items/2")));
    }

    @Test
    void mapsCartRoutes() throws Exception {
        assertSuccess(mockMvc.perform(get("/cart").header("X-User-Id", "2")));
        assertSuccess(mockMvc.perform(get("/cart/cart-test")));
        assertSuccess(mockMvc.perform(post("/cart/items")
                .header("X-User-Id", "2")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"menuItemId\":2,\"quantity\":1}")));
        assertSuccess(mockMvc.perform(put("/cart/items/2")
                .header("X-User-Id", "2")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"quantity\":2}")));
        assertSuccess(mockMvc.perform(delete("/cart/items/2").header("X-User-Id", "2")));
        assertSuccess(mockMvc.perform(delete("/cart").header("X-User-Id", "2")));
    }

    @Test
    void mapsOrderRoutes() throws Exception {
        String request = "{\"deliveryAddress\":{\"addressLine1\":\"1 Main Street\","
                + "\"city\":\"Bangalore\",\"state\":\"Karnataka\",\"postalCode\":\"560001\","
                + "\"contactName\":\"Test User\",\"contactPhone\":\"9876543210\"},"
                + "\"paymentMethod\":\"CASH_ON_DELIVERY\"}";
        assertSuccess(mockMvc.perform(post("/orders")
                .header("X-User-Id", "2")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request)));
        assertSuccess(mockMvc.perform(get("/orders").header("X-User-Id", "2")));
        assertSuccess(mockMvc.perform(get("/orders/2")));
        assertSuccess(mockMvc.perform(get("/orders/number/ORD-TEST-10")));
        assertSuccess(mockMvc.perform(put("/orders/2/status").param("status", OrderStatus.CONFIRMED.name())));
        assertSuccess(mockMvc.perform(post("/orders/2/cancel").param("reason", "test")));
    }

    @Test
    void mapsPaymentRoutes() throws Exception {
        assertSuccess(mockMvc.perform(post("/payments/2/process")
                .param("success", "true")
                .param("transactionId", "TEST-TXN")
                .param("gatewayResponse", "approved")));
        assertSuccess(mockMvc.perform(post("/payments/2/refund")));
        assertSuccess(mockMvc.perform(post("/payments/2/partial-refund").param("amount", "10.00")));
    }

    @Test
    void mapsDeliveryRoutes() throws Exception {
        assertSuccess(mockMvc.perform(get("/deliveries/partner/3")));
        assertSuccess(mockMvc.perform(get("/deliveries/partner/3/active")));
        assertSuccess(mockMvc.perform(post("/deliveries/1/assign/3")));
        assertSuccess(mockMvc.perform(put("/deliveries/1/status").param("status", DeliveryStatus.PICKED_UP.name())));
    }

    private void assertSuccess(ResultActions result) throws Exception {
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
