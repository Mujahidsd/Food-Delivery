package com.example.fooddelivery.repository;

import com.example.fooddelivery.model.MenuItem;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    @Cacheable(value = "menuItemEntities", key = "#id")
    Optional<MenuItem> findById(Long id);

    @Cacheable(value = "menuItemEntities", key = "'restaurant_' + #restaurantId")
    List<MenuItem> findByRestaurantIdAndIsAvailableTrueOrderBySortOrderAsc(@Param("restaurantId") Long restaurantId);

    List<MenuItem> findByRestaurantId(Long restaurantId);

    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :restaurantId AND m.isAvailable = true AND LOWER(m.category) = LOWER(:category) ORDER BY m.sortOrder")
    List<MenuItem> findByRestaurantAndCategory(@Param("restaurantId") Long restaurantId, @Param("category") String category);

    @Query("SELECT DISTINCT m.category FROM MenuItem m WHERE m.restaurant.id = :restaurantId AND m.isAvailable = true")
    List<String> findCategoriesByRestaurant(@Param("restaurantId") Long restaurantId);

    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :restaurantId AND m.isAvailable = true AND LOWER(m.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<MenuItem> searchByName(@Param("restaurantId") Long restaurantId, @Param("search") String search);
}