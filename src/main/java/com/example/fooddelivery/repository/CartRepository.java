package com.example.fooddelivery.repository;

import com.example.fooddelivery.model.Cart;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.Optional;

@Repository
public class CartRepository {

    private static final String CART_KEY_PREFIX = "cart:";
    private static final Duration CART_TTL = Duration.ofMinutes(30);

    private final RedisTemplate<String, Object> redisTemplate;

    public CartRepository(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void save(Cart cart) {
        String key = CART_KEY_PREFIX + cart.getCartId();
        redisTemplate.opsForValue().set(key, cart, CART_TTL);

        if (cart.getUserId() != null) {
            String userCartKey = "user:cart:" + cart.getUserId();
            redisTemplate.opsForValue().set(userCartKey, cart.getCartId(), CART_TTL);
        }
    }

    public Optional<Cart> findById(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        Cart cart = (Cart) redisTemplate.opsForValue().get(key);
        return Optional.ofNullable(cart);
    }

    public Optional<Cart> findByUserId(Long userId) {
        String userCartKey = "user:cart:" + userId;
        String cartId = (String) redisTemplate.opsForValue().get(userCartKey);
        if (cartId != null) {
            return findById(cartId);
        }
        return Optional.empty();
    }

    public void deleteById(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        Cart cart = (Cart) redisTemplate.opsForValue().get(key);
        if (cart != null && cart.getUserId() != null) {
            String userCartKey = "user:cart:" + cart.getUserId();
            redisTemplate.delete(userCartKey);
        }
        redisTemplate.delete(key);
    }

    public void deleteByUserId(Long userId) {
        String userCartKey = "user:cart:" + userId;
        String cartId = (String) redisTemplate.opsForValue().get(userCartKey);
        if (cartId != null) {
            deleteById(cartId);
        }
        redisTemplate.delete(userCartKey);
    }

    public boolean existsById(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    public void extendTtl(String cartId) {
        String key = CART_KEY_PREFIX + cartId;
        redisTemplate.expire(key, CART_TTL);
    }
}