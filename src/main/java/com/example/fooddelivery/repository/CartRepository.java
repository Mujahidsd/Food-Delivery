package com.example.fooddelivery.repository;

import com.example.fooddelivery.model.Cart;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.Optional;

@Repository
public class CartRepository {

    private static final String CART_KEY_PREFIX = "cart:";
    private static final Duration CART_TTL = Duration.ofMinutes(30);

    private final RedisTemplate<String, Cart> cartRedisTemplate;
    private final StringRedisTemplate stringRedisTemplate;

    public CartRepository(
            RedisTemplate<String, Cart> cartRedisTemplate,
            StringRedisTemplate stringRedisTemplate) {
        this.cartRedisTemplate = cartRedisTemplate;
        this.stringRedisTemplate = stringRedisTemplate;
    }

    public void save(Cart cart) {
        String key = CART_KEY_PREFIX + cart.getCartId();
        cartRedisTemplate.opsForValue().set(key, cart, CART_TTL);

        if (cart.getUserId() != null) {
            String userCartKey = "user:cart:" + cart.getUserId();
            stringRedisTemplate.opsForValue().set(userCartKey, cart.getCartId(), CART_TTL);
        }
    }

    public Optional<Cart> findById(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        Cart cart = cartRedisTemplate.opsForValue().get(key);
        return Optional.ofNullable(cart);
    }

    public Optional<Cart> findByUserId(Long userId) {
        String userCartKey = "user:cart:" + userId;
        String cartId = stringRedisTemplate.opsForValue().get(userCartKey);
        if (cartId != null) {
            return findById(cartId);
        }
        return Optional.empty();
    }

    public void deleteById(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        Cart cart = cartRedisTemplate.opsForValue().get(key);
        if (cart != null && cart.getUserId() != null) {
            String userCartKey = "user:cart:" + cart.getUserId();
            stringRedisTemplate.delete(userCartKey);
        }
        cartRedisTemplate.delete(key);
    }

    public void deleteByUserId(Long userId) {
        String userCartKey = "user:cart:" + userId;
        String cartId = stringRedisTemplate.opsForValue().get(userCartKey);
        if (cartId != null) {
            deleteById(cartId);
        }
        stringRedisTemplate.delete(userCartKey);
    }

    public boolean existsById(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        return Boolean.TRUE.equals(cartRedisTemplate.hasKey(key));
    }

    public void extendTtl(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        cartRedisTemplate.expire(key, CART_TTL);
    }
}