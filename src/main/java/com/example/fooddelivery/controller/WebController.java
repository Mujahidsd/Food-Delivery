package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.CartDto;
import com.example.fooddelivery.dto.MenuItemDto;
import com.example.fooddelivery.dto.OrderDto;
import com.example.fooddelivery.dto.RestaurantDto;
import com.example.fooddelivery.service.CartService;
import com.example.fooddelivery.service.OrderService;
import com.example.fooddelivery.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/web")
@RequiredArgsConstructor
public class WebController {

    private final RestaurantService restaurantService;
    private final CartService cartService;
    private final OrderService orderService;

    @GetMapping("/")
    public String home(Model model) {
        List<RestaurantDto> restaurants = restaurantService.getAllActiveRestaurants();
        model.addAttribute("restaurants", restaurants);
        return "index";
    }

    @GetMapping("/restaurants/{id}")
    public String restaurantDetail(@PathVariable Long id, Model model) {
        RestaurantDto restaurant = restaurantService.getRestaurantById(id);
        List<MenuItemDto> menuItems = restaurantService.getMenuItems(id);
        List<String> categories = restaurantService.getCategories(id);

        model.addAttribute("restaurant", restaurant);
        model.addAttribute("menuItems", menuItems);
        model.addAttribute("categories", categories);
        return "restaurant-detail";
    }

    @GetMapping("/cart")
    public String cart(@RequestHeader(value = "X-User-Id", required = false, defaultValue = "1") Long userId, Model model) {
        CartDto cart = cartService.getCart(userId);
        model.addAttribute("cart", cart);
        return "cart";
    }

    @GetMapping("/checkout")
    public String checkout(@RequestHeader(value = "X-User-Id", required = false, defaultValue = "1") Long userId, Model model) {
        CartDto cart = cartService.getCart(userId);
        model.addAttribute("cart", cart);
        return "checkout";
    }

    @GetMapping("/orders")
    public String orders(@RequestHeader(value = "X-User-Id", required = false, defaultValue = "1") Long userId, Model model) {
        List<OrderDto> orders = orderService.getUserOrders(userId);
        model.addAttribute("orders", orders);
        return "orders";
    }

    @GetMapping("/orders/{id}")
    public String orderDetail(@PathVariable Long id, Model model) {
        OrderDto order = orderService.getOrderById(id);
        model.addAttribute("order", order);
        return "order-detail";
    }

    @GetMapping("/tracking/{orderNumber}")
    public String tracking(@PathVariable String orderNumber, Model model) {
        OrderDto order = orderService.getOrderByNumber(orderNumber);
        model.addAttribute("order", order);
        return "tracking";
    }

    @GetMapping("/admin/dashboard")
    public String adminDashboard(Model model) {
        return "admin/dashboard";
    }

    @GetMapping("/partner/dashboard")
    public String partnerDashboard(Model model) {
        return "partner/dashboard";
    }
}