package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.AddToCartRequest;
import com.example.fooddelivery.dto.ApiResponse;
import com.example.fooddelivery.dto.CartDto;
import com.example.fooddelivery.dto.UpdateCartItemRequest;
import com.example.fooddelivery.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartDto>> getCart(@RequestHeader("X-User-Id") Long userId) {
        CartDto cart = cartService.getCart(userId);
        return ResponseEntity.ok(ApiResponse.success(cart));
    }

    @GetMapping("/{cartId}")
    public ResponseEntity<ApiResponse<CartDto>> getCartById(@PathVariable String cartId) {
        CartDto cart = cartService.getCartById(cartId);
        return ResponseEntity.ok(ApiResponse.success(cart));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartDto>> addToCart(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody AddToCartRequest request) {
        CartDto cart = cartService.addToCart(userId, request);
        return ResponseEntity.ok(ApiResponse.success("Item added to cart", cart));
    }

    @PutMapping("/items/{menuItemId}")
    public ResponseEntity<ApiResponse<CartDto>> updateCartItem(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long menuItemId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        CartDto cart = cartService.updateCartItem(userId, menuItemId, request);
        return ResponseEntity.ok(ApiResponse.success("Cart updated", cart));
    }

    @DeleteMapping("/items/{menuItemId}")
    public ResponseEntity<ApiResponse<CartDto>> removeFromCart(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long menuItemId) {
        CartDto cart = cartService.removeFromCart(userId, menuItemId);
        return ResponseEntity.ok(ApiResponse.success("Item removed from cart", cart));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(@RequestHeader("X-User-Id") Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok(ApiResponse.success("Cart cleared", null));
    }
}