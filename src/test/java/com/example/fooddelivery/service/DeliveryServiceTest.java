package com.example.fooddelivery.service;

import com.example.fooddelivery.model.Delivery;
import com.example.fooddelivery.model.DeliveryAddress;
import com.example.fooddelivery.model.Order;
import com.example.fooddelivery.model.Restaurant;
import com.example.fooddelivery.repository.DeliveryRepository;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DeliveryServiceTest {

    @Test
    void usesDefaultDropoffCoordinatesWhenAddressCoordinatesAreMissing() {
        DeliveryRepository deliveryRepository = mock(DeliveryRepository.class);
        when(deliveryRepository.save(any(Delivery.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        DeliveryService service = new DeliveryService(deliveryRepository, null, null);
        Order order = Order.builder()
                .restaurant(Restaurant.builder().build())
                .deliveryAddress(DeliveryAddress.builder().build())
                .build();

        Delivery delivery = service.createDelivery(order);

        assertEquals(12.9716, delivery.getDropoffLatitude());
        assertEquals(77.5946, delivery.getDropoffLongitude());
    }
}
