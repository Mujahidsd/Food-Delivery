package com.example.fooddelivery.service;

import com.example.fooddelivery.model.Delivery;
import com.example.fooddelivery.model.DeliveryAddress;
import com.example.fooddelivery.model.DeliveryStatus;
import com.example.fooddelivery.model.Order;
import com.example.fooddelivery.model.OrderStatus;
import com.example.fooddelivery.model.Payment;
import com.example.fooddelivery.model.PaymentMethod;
import com.example.fooddelivery.model.PaymentStatus;
import com.example.fooddelivery.model.Restaurant;
import com.example.fooddelivery.model.User;
import com.example.fooddelivery.model.UserRole;
import com.example.fooddelivery.producer.OrderEventProducer;
import com.example.fooddelivery.repository.DeliveryRepository;
import com.example.fooddelivery.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DeliveryServiceTest {

    private final DeliveryRepository deliveryRepository = mock(DeliveryRepository.class);
    private final UserRepository userRepository = mock(UserRepository.class);
    private final OrderEventProducer orderEventProducer = mock(OrderEventProducer.class);
    private final PaymentService paymentService = mock(PaymentService.class);
    private final DeliveryService service = new DeliveryService(
            deliveryRepository, userRepository, orderEventProducer, paymentService);

    @BeforeEach
    void setUp() {
        when(deliveryRepository.save(any(Delivery.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void usesDefaultDropoffCoordinatesWhenAddressCoordinatesAreMissing() {
        Order order = Order.builder()
                .restaurant(Restaurant.builder().build())
                .deliveryAddress(DeliveryAddress.builder().build())
                .build();

        Delivery delivery = service.createDelivery(order);

        assertEquals(12.9716, delivery.getDropoffLatitude());
        assertEquals(77.5946, delivery.getDropoffLongitude());
        assertEquals(DeliveryStatus.PENDING, delivery.getStatus());
    }

    @Test
    void cancellationMarksPendingOrAssignedDeliveryCancelled() {
        Delivery delivery = Delivery.builder().id(10L).status(DeliveryStatus.ASSIGNED).build();
        when(deliveryRepository.findById(10L)).thenReturn(Optional.of(delivery));

        var result = service.cancelDelivery(10L);

        assertEquals(DeliveryStatus.CANCELLED, delivery.getStatus());
        assertEquals(DeliveryStatus.CANCELLED, result.getStatus());
    }

    @Test
    void assignsOnlyDeliveryPartnerUsers() {
        Delivery delivery = Delivery.builder().id(10L).status(DeliveryStatus.PENDING).build();
        User partner = User.builder()
                .id(3L)
                .firstName("Delivery")
                .lastName("Partner")
                .role(UserRole.DELIVERY_PARTNER)
                .build();
        when(deliveryRepository.findById(10L)).thenReturn(Optional.of(delivery));
        when(userRepository.findById(3L)).thenReturn(Optional.of(partner));

        var result = service.assignDeliveryPartner(10L, 3L);

        assertEquals(DeliveryStatus.ASSIGNED, result.getStatus());
        assertEquals(3L, result.getDeliveryPartnerId());
    }

    @Test
    void partnerDeliveryQueriesReturnRepositoryDataAndOnlyActiveStatuses() {
        Delivery assigned = Delivery.builder().id(10L).status(DeliveryStatus.ASSIGNED).build();
        when(deliveryRepository.findByDeliveryPartnerId(3L)).thenReturn(List.of(assigned));
        when(deliveryRepository.findByDeliveryPartnerIdAndStatusIn(eq(3L), any()))
                .thenReturn(List.of(assigned));

        assertEquals(1, service.getPartnerDeliveries(3L).size());
        assertEquals(1, service.getPartnerActiveDeliveries(3L).size());
        verify(deliveryRepository).findByDeliveryPartnerIdAndStatusIn(eq(3L), argThat(statuses ->
                statuses.contains(DeliveryStatus.ASSIGNED)
                        && statuses.contains(DeliveryStatus.PICKED_UP)
                        && !statuses.contains(DeliveryStatus.CANCELLED)));
    }

    @Test
    void cannotCancelDeliveryAfterPickup() {
        Delivery delivery = Delivery.builder().id(10L).status(DeliveryStatus.PICKED_UP).build();
        when(deliveryRepository.findById(10L)).thenReturn(Optional.of(delivery));

        assertThrows(IllegalStateException.class, () -> service.cancelDelivery(10L));
    }

    @Test
    void deliveryFailureCancelsOrderAndUnsettledPayment() {
        Order order = Order.builder().status(OrderStatus.OUT_FOR_DELIVERY).build();
        Payment payment = Payment.builder()
                .id(20L)
                .order(order)
                .paymentMethod(PaymentMethod.CASH_ON_DELIVERY)
                .status(PaymentStatus.PENDING)
                .build();
        order.setPayment(payment);
        Delivery delivery = Delivery.builder()
                .id(10L)
                .status(DeliveryStatus.IN_TRANSIT)
                .order(order)
                .build();
        when(deliveryRepository.findById(10L)).thenReturn(Optional.of(delivery));

        service.updateDeliveryStatus(10L, DeliveryStatus.FAILED);

        assertEquals(OrderStatus.CANCELLED, order.getStatus());
        verify(paymentService).cancelPayment(eq(20L));
    }

    @Test
    void completingCashOnDeliveryAlsoCompletesPayment() {
        Order order = Order.builder().status(OrderStatus.OUT_FOR_DELIVERY).build();
        Payment payment = Payment.builder()
                .id(20L)
                .order(order)
                .paymentMethod(PaymentMethod.CASH_ON_DELIVERY)
                .status(PaymentStatus.PENDING)
                .build();
        order.setPayment(payment);
        Delivery delivery = Delivery.builder()
                .id(10L)
                .status(DeliveryStatus.ARRIVED)
                .order(order)
                .build();
        when(deliveryRepository.findById(10L)).thenReturn(Optional.of(delivery));

        service.updateDeliveryStatus(10L, DeliveryStatus.DELIVERED);

        assertEquals(OrderStatus.DELIVERED, order.getStatus());
        verify(paymentService).completeCashOnDeliveryPayment(20L);
    }
}
