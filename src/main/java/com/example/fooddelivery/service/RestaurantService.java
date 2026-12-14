package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.MenuItemDto;
import com.example.fooddelivery.dto.RestaurantDto;
import com.example.fooddelivery.exception.ResourceNotFoundException;
import com.example.fooddelivery.model.MenuItem;
import com.example.fooddelivery.model.Restaurant;
import com.example.fooddelivery.repository.MenuItemRepository;
import com.example.fooddelivery.repository.RestaurantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;

    @Cacheable(value = "restaurants", key = "'all_active'")
    public List<RestaurantDto> getAllActiveRestaurants() {
        return restaurantRepository.findByIsActiveTrueAndIsOpenTrue().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "restaurants", key = "#id")
    public RestaurantDto getRestaurantById(Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", "id", id));
        return convertToDto(restaurant);
    }

    @Cacheable(value = "restaurants", key = "'city_' + #city")
    public List<RestaurantDto> getRestaurantsByCity(String city) {
        return restaurantRepository.findActiveByCity(city).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<RestaurantDto> searchRestaurants(String query) {
        return restaurantRepository.searchByName(query).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<RestaurantDto> getRestaurantsByCuisine(String cuisine) {
        return restaurantRepository.findByCuisineType(cuisine).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "menuItems", key = "'restaurant_' + #restaurantId")
    public List<MenuItemDto> getMenuItems(Long restaurantId) {
        return menuItemRepository.findByRestaurantIdAndIsAvailableTrueOrderBySortOrderAsc(restaurantId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<String> getCategories(Long restaurantId) {
        return menuItemRepository.findCategoriesByRestaurant(restaurantId);
    }

    public List<MenuItemDto> getMenuItemsByCategory(Long restaurantId, String category) {
        return menuItemRepository.findByRestaurantAndCategory(restaurantId, category).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public MenuItemDto getMenuItemById(Long id) {
        MenuItem menuItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item", "id", id));
        return convertToDto(menuItem);
    }

    public BigDecimal getDeliveryFee(Long restaurantId) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", "id", restaurantId));
        return restaurant.getDeliveryFee();
    }

    public BigDecimal getMinimumOrderAmount(Long restaurantId) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant", "id", restaurantId));
        return restaurant.getMinimumOrderAmount();
    }

    @Transactional
    public RestaurantDto createRestaurant(RestaurantDto dto) {
        Restaurant restaurant = convertToEntity(dto);
        restaurant = restaurantRepository.save(restaurant);
        log.info("Created restaurant: {}", restaurant.getName());
        return convertToDto(restaurant);
    }

    private RestaurantDto convertToDto(Restaurant restaurant) {
        List<MenuItemDto> menuItemDtos = restaurant.getMenuItems().stream()
                .filter(MenuItem::getIsAvailable)
                .map(this::convertToDto)
                .collect(Collectors.toList());

        return RestaurantDto.builder()
                .id(restaurant.getId())
                .name(restaurant.getName())
                .description(restaurant.getDescription())
                .imageUrl(restaurant.getImageUrl())
                .cuisineType(restaurant.getCuisineType())
                .addressLine1(restaurant.getAddressLine1())
                .addressLine2(restaurant.getAddressLine2())
                .city(restaurant.getCity())
                .state(restaurant.getState())
                .postalCode(restaurant.getPostalCode())
                .phoneNumber(restaurant.getPhoneNumber())
                .email(restaurant.getEmail())
                .openingTime(restaurant.getOpeningTime())
                .closingTime(restaurant.getClosingTime())
                .deliveryRadiusKm(restaurant.getDeliveryRadiusKm())
                .minimumOrderAmount(restaurant.getMinimumOrderAmount())
                .deliveryFee(restaurant.getDeliveryFee())
                .averageRating(restaurant.getAverageRating())
                .totalReviews(restaurant.getTotalReviews())
                .isActive(restaurant.getIsActive())
                .isOpen(restaurant.getIsOpen())
                .isOpenNow(restaurant.isOpenNow())
                .menuItems(menuItemDtos)
                .build();
    }

    private MenuItemDto convertToDto(MenuItem menuItem) {
        return MenuItemDto.builder()
                .id(menuItem.getId())
                .restaurantId(menuItem.getRestaurant().getId())
                .name(menuItem.getName())
                .description(menuItem.getDescription())
                .imageUrl(menuItem.getImageUrl())
                .category(menuItem.getCategory())
                .price(menuItem.getPrice())
                .originalPrice(menuItem.getOriginalPrice())
                .discountPercentage(menuItem.getDiscountPercentage())
                .isVegetarian(menuItem.getIsVegetarian())
                .isVegan(menuItem.getIsVegan())
                .isSpicy(menuItem.getIsSpicy())
                .isAvailable(menuItem.getIsAvailable())
                .preparationTimeMinutes(menuItem.getPreparationTimeMinutes())
                .calories(menuItem.getCalories())
                .sortOrder(menuItem.getSortOrder())
                .build();
    }

    private Restaurant convertToEntity(RestaurantDto dto) {
        return Restaurant.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .imageUrl(dto.getImageUrl())
                .cuisineType(dto.getCuisineType())
                .addressLine1(dto.getAddressLine1())
                .addressLine2(dto.getAddressLine2())
                .city(dto.getCity())
                .state(dto.getState())
                .postalCode(dto.getPostalCode())
                .phoneNumber(dto.getPhoneNumber())
                .email(dto.getEmail())
                .openingTime(dto.getOpeningTime())
                .closingTime(dto.getClosingTime())
                .deliveryRadiusKm(dto.getDeliveryRadiusKm())
                .minimumOrderAmount(dto.getMinimumOrderAmount())
                .deliveryFee(dto.getDeliveryFee())
                .build();
    }
}