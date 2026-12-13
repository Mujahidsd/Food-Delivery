package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.ApiResponse;
import com.example.fooddelivery.dto.MenuItemDto;
import com.example.fooddelivery.dto.RestaurantDto;
import com.example.fooddelivery.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/restaurants")
@RequiredArgsConstructor
public class RestaurantController {

    private final RestaurantService restaurantService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RestaurantDto>>> getAllRestaurants() {
        List<RestaurantDto> restaurants = restaurantService.getAllActiveRestaurants();
        return ResponseEntity.ok(ApiResponse.success(restaurants));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RestaurantDto>> getRestaurant(@PathVariable Long id) {
        RestaurantDto restaurant = restaurantService.getRestaurantById(id);
        return ResponseEntity.ok(ApiResponse.success(restaurant));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<ApiResponse<List<RestaurantDto>>> getRestaurantsByCity(@PathVariable String city) {
        List<RestaurantDto> restaurants = restaurantService.getRestaurantsByCity(city);
        return ResponseEntity.ok(ApiResponse.success(restaurants));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<RestaurantDto>>> searchRestaurants(@RequestParam String q) {
        List<RestaurantDto> restaurants = restaurantService.searchRestaurants(q);
        return ResponseEntity.ok(ApiResponse.success(restaurants));
    }

    @GetMapping("/cuisine/{cuisine}")
    public ResponseEntity<ApiResponse<List<RestaurantDto>>> getRestaurantsByCuisine(@PathVariable String cuisine) {
        List<RestaurantDto> restaurants = restaurantService.getRestaurantsByCuisine(cuisine);
        return ResponseEntity.ok(ApiResponse.success(restaurants));
    }

    @GetMapping("/{id}/menu")
    public ResponseEntity<ApiResponse<List<MenuItemDto>>> getMenu(@PathVariable Long id) {
        List<MenuItemDto> menuItems = restaurantService.getMenuItems(id);
        return ResponseEntity.ok(ApiResponse.success(menuItems));
    }

    @GetMapping("/{id}/categories")
    public ResponseEntity<ApiResponse<List<String>>> getCategories(@PathVariable Long id) {
        List<String> categories = restaurantService.getCategories(id);
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @GetMapping("/{id}/menu/category/{category}")
    public ResponseEntity<ApiResponse<List<MenuItemDto>>> getMenuByCategory(
            @PathVariable Long id,
            @PathVariable String category) {
        List<MenuItemDto> menuItems = restaurantService.getMenuItemsByCategory(id, category);
        return ResponseEntity.ok(ApiResponse.success(menuItems));
    }

    @GetMapping("/menu-items/{id}")
    public ResponseEntity<ApiResponse<MenuItemDto>> getMenuItem(@PathVariable Long id) {
        MenuItemDto menuItem = restaurantService.getMenuItemById(id);
        return ResponseEntity.ok(ApiResponse.success(menuItem));
    }
}