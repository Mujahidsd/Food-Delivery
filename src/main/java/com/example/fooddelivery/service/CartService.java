package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.AddToCartRequest;
import com.example.fooddelivery.dto.CartDto;
import com.example.fooddelivery.dto.CartItemDto;
import com.example.fooddelivery.dto.UpdateCartItemRequest;
import com.example.fooddelivery.model.Cart;
import com.example.fooddelivery.model.CartItem;
import com.example.fooddelivery.model.MenuItem;
import com.example.fooddelivery.repository.CartRepository;
import com.example.fooddelivery.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CartService {

    private final CartRepository cartRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantService restaurantService;

    public CartDto getCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .map(this::convertToDto)
                .orElseGet(() -> createEmptyCartDto(userId));
    }

    public CartDto getCartById(String cartId) {
        return cartRepository.findById(cartId)
                .map(this::convertToDto)
                .orElseThrow(() -> new IllegalArgumentException("Cart not found: " + cartId));
    }

    @Transactional
    public CartDto addToCart(Long userId, AddToCartRequest request) {
        MenuItem menuItem = menuItemRepository.findById(request.getMenuItemId())
                .orElseThrow(() -> new IllegalArgumentException("Menu item not found: " + request.getMenuItemId()));

        if (!menuItem.getIsAvailable()) {
            throw new IllegalStateException("Menu item is not available: " + menuItem.getName());
        }

        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> Cart.createNew(userId));

        if (cart.getRestaurantId() != null && !cart.getRestaurantId().equals(menuItem.getRestaurant().getId())) {
            throw new IllegalStateException("Cannot add items from different restaurants. Please clear cart first.");
        }

        cart.setRestaurantId(menuItem.getRestaurant().getId());

        CartItem cartItem = cart.getItems().get(menuItem.getId());
        if (cartItem != null) {
            cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());
            cartItem.calculateTotalPrice();
        } else {
            cartItem = CartItem.builder()
                    .menuItemId(menuItem.getId())
                    .name(menuItem.getName())
                    .imageUrl(menuItem.getImageUrl())
                    .quantity(request.getQuantity())
                    .unitPrice(menuItem.getPrice())
                    .specialInstructions(request.getSpecialInstructions())
                    .isVegetarian(menuItem.getIsVegetarian())
                    .preparationTimeMinutes(menuItem.getPreparationTimeMinutes())
                    .build();
            cartItem.calculateTotalPrice();
        }

        cart.addItem(cartItem);
        cartRepository.save(cart);

        log.info("Added item {} to cart for user {}", menuItem.getName(), userId);
        return convertToDto(cart);
    }

    @Transactional
    public CartDto updateCartItem(Long userId, Long menuItemId, UpdateCartItemRequest request) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Cart not found for user: " + userId));

        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            cart.removeItem(menuItemId);
        } else {
            cart.updateQuantity(menuItemId, request.getQuantity());
        }

        cartRepository.save(cart);
        log.info("Updated cart item {} for user {}", menuItemId, userId);
        return convertToDto(cart);
    }

    @Transactional
    public CartDto removeFromCart(Long userId, Long menuItemId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Cart not found for user: " + userId));

        cart.removeItem(menuItemId);
        cartRepository.save(cart);
        log.info("Removed item {} from cart for user {}", menuItemId, userId);
        return convertToDto(cart);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
        log.info("Cleared cart for user {}", userId);
    }

    @Transactional
    public CartDto updateCartFromOrder(Long userId, CartDto cartDto) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> Cart.createNew(userId));

        cart.setRestaurantId(cartDto.getRestaurantId());
        cart.getItems().clear();

        if (cartDto.getItems() != null) {
            for (CartItemDto itemDto : cartDto.getItems()) {
                CartItem item = CartItem.builder()
                        .menuItemId(itemDto.getMenuItemId())
                        .name(itemDto.getName())
                        .imageUrl(itemDto.getImageUrl())
                        .quantity(itemDto.getQuantity())
                        .unitPrice(itemDto.getUnitPrice())
                        .specialInstructions(itemDto.getSpecialInstructions())
                        .isVegetarian(itemDto.getIsVegetarian())
                        .preparationTimeMinutes(itemDto.getPreparationTimeMinutes())
                        .build();
                item.calculateTotalPrice();
                cart.addItem(item);
            }
        }

        cartRepository.save(cart);
        return convertToDto(cart);
    }

    private CartDto createEmptyCartDto(Long userId) {
        return CartDto.builder()
                .cartId(null)
                .userId(userId)
                .restaurantId(null)
                .items(List.of())
                .subtotal(BigDecimal.ZERO)
                .deliveryFee(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .discountAmount(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .totalItems(0)
                .build();
    }

    private CartDto convertToDto(Cart cart) {
        List<CartItemDto> itemDtos = cart.getItems().values().stream()
                .map(this::convertItemToDto)
                .collect(Collectors.toList());

        BigDecimal deliveryFee = BigDecimal.ZERO;
        if (cart.getRestaurantId() != null) {
            deliveryFee = restaurantService.getDeliveryFee(cart.getRestaurantId());
        }

        return CartDto.builder()
                .cartId(cart.getCartId())
                .userId(cart.getUserId())
                .restaurantId(cart.getRestaurantId())
                .items(itemDtos)
                .subtotal(cart.getSubtotal())
                .deliveryFee(deliveryFee)
                .taxAmount(cart.getTaxAmount())
                .discountAmount(cart.getDiscountAmount())
                .totalAmount(cart.getTotalAmount().add(deliveryFee))
                .totalItems(cart.getTotalItems())
                .createdAt(cart.getCreatedAt())
                .updatedAt(cart.getUpdatedAt())
                .version(cart.getVersion())
                .build();
    }

    private CartItemDto convertItemToDto(CartItem item) {
        return CartItemDto.builder()
                .menuItemId(item.getMenuItemId())
                .name(item.getName())
                .imageUrl(item.getImageUrl())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .totalPrice(item.getTotalPrice())
                .specialInstructions(item.getSpecialInstructions())
                .isVegetarian(item.getIsVegetarian())
                .preparationTimeMinutes(item.getPreparationTimeMinutes())
                .build();
    }
}