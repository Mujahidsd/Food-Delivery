package com.example.fooddelivery.repository;

import com.example.fooddelivery.model.Restaurant;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {

    @Cacheable(value = "restaurantEntities", key = "#id")
    Optional<Restaurant> findById(Long id);

    @Cacheable(value = "restaurantEntities", key = "'all_active'")
    List<Restaurant> findByIsActiveTrueAndIsOpenTrue();

    List<Restaurant> findByIsActiveTrue();

    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND r.city = :city")
    List<Restaurant> findActiveByCity(@Param("city") String city);

    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND LOWER(r.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Restaurant> searchByName(@Param("search") String search);

    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND LOWER(r.cuisineType) = LOWER(:cuisine)")
    List<Restaurant> findByCuisineType(@Param("cuisine") String cuisine);

    boolean existsByName(String name);
}