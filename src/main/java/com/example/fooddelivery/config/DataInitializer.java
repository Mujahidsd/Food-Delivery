package com.example.fooddelivery.config;

import com.example.fooddelivery.model.*;
import com.example.fooddelivery.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already initialized, skipping...");
            return;
        }

        log.info("Initializing sample data...");

        // Create Users
        User admin = createUser("admin@fooddelivery.com", "admin123", "Admin", "User", UserRole.ADMIN);
        User customer = createUser("john@example.com", "password123", "John", "Doe", UserRole.CUSTOMER);
        User partner1 = createUser("partner1@fooddelivery.com", "password123", "Raj", "Kumar", UserRole.DELIVERY_PARTNER);
        User partner2 = createUser("partner2@fooddelivery.com", "password123", "Priya", "Sharma", UserRole.DELIVERY_PARTNER);
        User owner1 = createUser("owner1@fooddelivery.com", "password123", "Amit", "Patel", UserRole.RESTAURANT_OWNER);
        User owner2 = createUser("owner2@fooddelivery.com", "password123", "Sunita", "Reddy", UserRole.RESTAURANT_OWNER);

        // Create Addresses for Customer
        createAddress(customer, "123 Main Street", "Apt 4B", "Bangalore", "Karnataka", "560001", "India", true, AddressType.HOME, 12.9716, 77.5946);
        createAddress(customer, "456 Tech Park", "Building 3", "Bangalore", "Karnataka", "560100", "India", false, AddressType.WORK, 12.9352, 77.6245);

        // Create Restaurants
        Restaurant r1 = createRestaurant("Spice Kitchen", "Authentic North Indian cuisine with modern twist",
                "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
                "North Indian", "123 Brigade Road", "", "Bangalore", "Karnataka", "560001",
                "9876543210", "spicekitchen@example.com", LocalTime.of(11, 0), LocalTime.of(23, 0),
                10.0, BigDecimal.valueOf(199), BigDecimal.valueOf(29), owner1);

        Restaurant r2 = createRestaurant("Burger House", "Gourmet burgers made with fresh ingredients",
                "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop",
                "American", "456 Koramangala", "", "Bangalore", "Karnataka", "560034",
                "9876543211", "burgerhouse@example.com", LocalTime.of(12, 0), LocalTime.of(22, 0),
                8.0, BigDecimal.valueOf(149), BigDecimal.valueOf(19), owner1);

        Restaurant r3 = createRestaurant("Pizza Palace", "Wood-fired pizzas with authentic Italian recipes",
                "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop",
                "Italian", "789 Indiranagar", "", "Bangalore", "Karnataka", "560038",
                "9876543212", "pizzapalace@example.com", LocalTime.of(11, 30), LocalTime.of(23, 30),
                12.0, BigDecimal.valueOf(249), BigDecimal.valueOf(39), owner2);

        Restaurant r4 = createRestaurant("Sushi Express", "Fresh sushi and Japanese delicacies",
                "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop",
                "Japanese", "321 Whitefield", "", "Bangalore", "Karnataka", "560066",
                "9876543213", "sushiexpress@example.com", LocalTime.of(12, 0), LocalTime.of(22, 30),
                6.0, BigDecimal.valueOf(299), BigDecimal.valueOf(49), owner2);

        Restaurant r5 = createRestaurant("Taco Town", "Authentic Mexican street food",
                "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400&h=300&fit=crop",
                "Mexican", "654 HSR Layout", "", "Bangalore", "Karnataka", "560102",
                "9876543214", "tacotown@example.com", LocalTime.of(11, 0), LocalTime.of(23, 0),
                9.0, BigDecimal.valueOf(179), BigDecimal.valueOf(25), owner1);

        // Create Menu Items for Spice Kitchen
        createMenuItems(r1, Arrays.asList(
                new MenuItemData("Butter Chicken", "Tender chicken in rich tomato butter gravy", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=200&h=200&fit=crop", "Main Course", BigDecimal.valueOf(280), BigDecimal.valueOf(320), true, false, false, 20, 350, 1),
                new MenuItemData("Paneer Tikka Masala", "Cottage cheese cubes in spiced tomato gravy", "https://images.unsplash.com/photo-1631452180539-96aca7d48382?w=200&h=200&fit=crop", "Main Course", BigDecimal.valueOf(240), BigDecimal.valueOf(280), true, false, false, 18, 320, 2),
                new MenuItemData("Garlic Naan", "Soft leavened bread with garlic and butter", "https://images.unsplash.com/photo-1623428187969-5da2d8107c5e?w=200&h=200&fit=crop", "Breads", BigDecimal.valueOf(60), BigDecimal.valueOf(80), true, true, false, 10, 180, 3),
                new MenuItemData("Jeera Rice", "Fragrant basmati rice with cumin seeds", "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200&h=200&fit=crop", "Rice", BigDecimal.valueOf(80), BigDecimal.valueOf(100), true, true, false, 12, 220, 4),
                new MenuItemData("Chicken Biryani", "Aromatic basmati rice with spiced chicken", "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=200&h=200&fit=crop", "Rice", BigDecimal.valueOf(320), BigDecimal.valueOf(380), false, false, true, 25, 450, 5),
                new MenuItemData("Dal Makhani", "Slow-cooked black lentils with cream", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=200&h=200&fit=crop", "Main Course", BigDecimal.valueOf(180), BigDecimal.valueOf(220), true, true, false, 15, 280, 6),
                new MenuItemData("Tandoori Chicken", "Yogurt-marinated chicken roasted in tandoor", "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=200&h=200&fit=crop", "Starters", BigDecimal.valueOf(350), BigDecimal.valueOf(400), false, false, true, 22, 420, 7),
                new MenuItemData("Gulab Jamun", "Soft milk-solid dumplings in rose syrup", "https://images.unsplash.com/photo-1589302168068-964664540993?w=200&h=200&fit=crop", "Desserts", BigDecimal.valueOf(90), BigDecimal.valueOf(120), true, false, false, 8, 250, 8)
        ));

        // Create Menu Items for Burger House
        createMenuItems(r2, Arrays.asList(
                new MenuItemData("Classic Cheeseburger", "Angus beef patty with cheddar, lettuce, tomato", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop", "Burgers", BigDecimal.valueOf(180), BigDecimal.valueOf(220), false, false, false, 12, 550, 1),
                new MenuItemData("Bacon Avocado Burger", "Beef patty with crispy bacon, avocado, chipotle mayo", "https://images.unsplash.com/photo-1553909489-cd47e5b020a8?w=200&h=200&fit=crop", "Burgers", BigDecimal.valueOf(240), BigDecimal.valueOf(280), false, false, false, 15, 680, 2),
                new MenuItemData("Veggie Burger", "Plant-based patty with fresh vegetables", "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=200&h=200&fit=crop", "Burgers", BigDecimal.valueOf(160), BigDecimal.valueOf(190), true, true, false, 10, 420, 3),
                new MenuItemData("Chicken Burger", "Crispy chicken fillet with slaw and mayo", "https://images.unsplash.com/photo-1606755962729-2a813bca210e?w=200&h=200&fit=crop", "Burgers", BigDecimal.valueOf(200), BigDecimal.valueOf(240), false, false, false, 14, 580, 4),
                new MenuItemData("French Fries", "Crispy golden fries with sea salt", "https://images.unsplash.com/photo-1639024471283-03518883512d?w=200&h=200&fit=crop", "Sides", BigDecimal.valueOf(90), BigDecimal.valueOf(120), true, true, false, 8, 320, 5),
                new MenuItemData("Onion Rings", "Beer-battered onion rings with ranch dip", "https://images.unsplash.com/photo-1639024471283-03518883512d?w=200&h=200&fit=crop", "Sides", BigDecimal.valueOf(110), BigDecimal.valueOf(140), true, false, false, 10, 380, 6),
                new MenuItemData("Chocolate Milkshake", "Rich chocolate shake with whipped cream", "https://images.unsplash.com/photo-1572490122747-3968b75ab69b?w=200&h=200&fit=crop", "Beverages", BigDecimal.valueOf(140), BigDecimal.valueOf(170), true, false, false, 5, 450, 7),
                new MenuItemData("Oreo Milkshake", "Cookies and cream shake", "https://images.unsplash.com/photo-1572490122747-3968b75ab69b?w=200&h=200&fit=crop", "Beverages", BigDecimal.valueOf(150), BigDecimal.valueOf(180), true, false, false, 5, 480, 8)
        ));

        // Create Menu Items for Pizza Palace
        createMenuItems(r3, Arrays.asList(
                new MenuItemData("Margherita Pizza", "San Marzano tomatoes, fresh mozzarella, basil", "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=200&h=200&fit=crop", "Pizzas", BigDecimal.valueOf(280), BigDecimal.valueOf(330), true, false, false, 15, 680, 1),
                new MenuItemData("Pepperoni Pizza", "Spicy pepperoni, mozzarella, tomato sauce", "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=200&h=200&fit=crop", "Pizzas", BigDecimal.valueOf(320), BigDecimal.valueOf(380), false, false, true, 16, 780, 2),
                new MenuItemData("BBQ Chicken Pizza", "Grilled chicken, BBQ sauce, red onions, cilantro", "https://images.unsplash.com/photo-1574071318508-1cdbab80d0c2?w=200&h=200&fit=crop", "Pizzas", BigDecimal.valueOf(350), BigDecimal.valueOf(410), false, false, false, 18, 820, 3),
                new MenuItemData("Veggie Supreme", "Bell peppers, mushrooms, olives, onions, tomatoes", "https://images.unsplash.com/photo-1574071318508-1cdbab80d0c2?w=200&h=200&fit=crop", "Pizzas", BigDecimal.valueOf(300), BigDecimal.valueOf(350), true, true, false, 15, 620, 4),
                new MenuItemData("Garlic Bread", "Toasted bread with garlic herb butter", "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=200&h=200&fit=crop", "Sides", BigDecimal.valueOf(120), BigDecimal.valueOf(150), true, false, false, 10, 280, 5),
                new MenuItemData("Caesar Salad", "Romaine, parmesan, croutons, caesar dressing", "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=200&h=200&fit=crop", "Salads", BigDecimal.valueOf(180), BigDecimal.valueOf(220), true, false, false, 8, 220, 6),
                new MenuItemData("Tiramisu", "Classic Italian coffee-flavored dessert", "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=200&h=200&fit=crop", "Desserts", BigDecimal.valueOf(160), BigDecimal.valueOf(200), true, false, false, 5, 380, 7)
        ));

        // Create Menu Items for Sushi Express
        createMenuItems(r4, Arrays.asList(
                new MenuItemData("Salmon Nigiri (6pc)", "Fresh salmon over seasoned rice", "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=200&h=200&fit=crop", "Nigiri", BigDecimal.valueOf(420), BigDecimal.valueOf(480), false, false, false, 12, 320, 1),
                new MenuItemData("Tuna Sashimi (8pc)", "Premium tuna slices", "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=200&h=200&fit=crop", "Sashimi", BigDecimal.valueOf(580), BigDecimal.valueOf(650), false, false, false, 10, 280, 2),
                new MenuItemData("California Roll (8pc)", "Crab, avocado, cucumber, tobiko", "https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=200&h=200&fit=crop", "Rolls", BigDecimal.valueOf(380), BigDecimal.valueOf(440), false, false, false, 12, 420, 3),
                new MenuItemData("Spicy Tuna Roll (8pc)", "Tuna, spicy mayo, cucumber", "https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=200&h=200&fit=crop", "Rolls", BigDecimal.valueOf(420), BigDecimal.valueOf(480), false, false, true, 12, 450, 4),
                new MenuItemData("Vegetable Tempura", "Assorted vegetables in light batter", "https://images.unsplash.com/photo-1544025162-d76694265947?w=200&h=200&fit=crop", "Appetizers", BigDecimal.valueOf(280), BigDecimal.valueOf(330), true, true, false, 10, 320, 5),
                new MenuItemData("Miso Soup", "Traditional soybean paste soup with tofu", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=200&h=200&fit=crop", "Soups", BigDecimal.valueOf(120), BigDecimal.valueOf(150), true, true, false, 5, 80, 6),
                new MenuItemData("Green Tea Ice Cream", "Matcha green tea ice cream", "https://images.unsplash.com/photo-1570197788417-0e8235b9b442?w=200&h=200&fit=crop", "Desserts", BigDecimal.valueOf(180), BigDecimal.valueOf(220), true, false, false, 5, 220, 7)
        ));

        // Create Menu Items for Taco Town
        createMenuItems(r5, Arrays.asList(
                new MenuItemData("Chicken Tacos (3pc)", "Grilled chicken, onions, cilantro, salsa", "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=200&h=200&fit=crop", "Tacos", BigDecimal.valueOf(220), BigDecimal.valueOf(260), false, false, false, 12, 480, 1),
                new MenuItemData("Beef Tacos (3pc)", "Seasoned ground beef, lettuce, cheese", "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=200&h=200&fit=crop", "Tacos", BigDecimal.valueOf(240), BigDecimal.valueOf(280), false, false, false, 12, 520, 2),
                new MenuItemData("Fish Tacos (3pc)", "Beer-battered fish, cabbage slaw, chipotle crema", "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=200&h=200&fit=crop", "Tacos", BigDecimal.valueOf(280), BigDecimal.valueOf(330), false, false, false, 14, 450, 3),
                new MenuItemData("Veggie Tacos (3pc)", "Grilled vegetables, black beans, avocado", "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=200&h=200&fit=crop", "Tacos", BigDecimal.valueOf(200), BigDecimal.valueOf(240), true, true, false, 10, 380, 4),
                new MenuItemData("Loaded Nachos", "Tortilla chips, cheese, jalapeños, guacamole", "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=200&h=200&fit=crop", "Appetizers", BigDecimal.valueOf(260), BigDecimal.valueOf(310), true, false, true, 10, 580, 5),
                new MenuItemData("Churros", "Cinnamon sugar churros with chocolate sauce", "https://images.unsplash.com/photo-1622088584134-871d3c4c8b5d?w=200&h=200&fit=crop", "Desserts", BigDecimal.valueOf(140), BigDecimal.valueOf(180), true, false, false, 8, 320, 6),
                new MenuItemData("Horchata", "Traditional rice milk drink with cinnamon", "https://images.unsplash.com/photo-1572490122747-3968b75ab69b?w=200&h=200&fit=crop", "Beverages", BigDecimal.valueOf(90), BigDecimal.valueOf(120), true, true, false, 3, 120, 7)
        ));

        log.info("Sample data initialization completed!");
    }

    private User createUser(String email, String password, String firstName, String lastName, UserRole role) {
        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode(password))
                .firstName(firstName)
                .lastName(lastName)
                .role(role)
                .isActive(true)
                .build();
        return userRepository.save(user);
    }

    private Address createAddress(User user, String line1, String line2, String city, String state,
                                  String postalCode, String country, boolean isDefault, AddressType type,
                                  Double lat, Double lng) {
        Address address = Address.builder()
                .user(user)
                .addressLine1(line1)
                .addressLine2(line2)
                .city(city)
                .state(state)
                .postalCode(postalCode)
                .country(country)
                .isDefault(isDefault)
                .addressType(type)
                .latitude(lat)
                .longitude(lng)
                .build();
        return user.getAddresses().add(address) ? address : null;
    }

    private Restaurant createRestaurant(String name, String description, String imageUrl, String cuisineType,
                                        String addressLine1, String addressLine2, String city, String state,
                                        String postalCode, String phone, String email, LocalTime openTime,
                                        LocalTime closeTime, Double radius, BigDecimal minOrder,
                                        BigDecimal deliveryFee, User owner) {
        Restaurant restaurant = Restaurant.builder()
                .name(name)
                .description(description)
                .imageUrl(imageUrl)
                .cuisineType(cuisineType)
                .addressLine1(addressLine1)
                .addressLine2(addressLine2)
                .city(city)
                .state(state)
                .postalCode(postalCode)
                .phoneNumber(phone)
                .email(email)
                .openingTime(openTime)
                .closingTime(closeTime)
                .deliveryRadiusKm(radius)
                .minimumOrderAmount(minOrder)
                .deliveryFee(deliveryFee)
                .isActive(true)
                .isOpen(true)
                .averageRating(BigDecimal.valueOf(4.5 + Math.random() * 0.5))
                .totalReviews((int) (Math.random() * 200) + 50)
                .build();
        return restaurantRepository.save(restaurant);
    }

    private void createMenuItems(Restaurant restaurant, List<MenuItemData> itemsData) {
        for (MenuItemData data : itemsData) {
            MenuItem item = MenuItem.builder()
                    .restaurant(restaurant)
                    .name(data.name)
                    .description(data.description)
                    .imageUrl(data.imageUrl)
                    .category(data.category)
                    .price(data.price)
                    .originalPrice(data.originalPrice)
                    .isVegetarian(data.isVegetarian)
                    .isVegan(data.isVegan)
                    .isSpicy(data.isSpicy)
                    .isAvailable(true)
                    .preparationTimeMinutes(data.prepTime)
                    .calories(data.calories)
                    .sortOrder(data.sortOrder)
                    .build();
            menuItemRepository.save(item);
        }
    }

    private record MenuItemData(
            String name,
            String description,
            String imageUrl,
            String category,
            BigDecimal price,
            BigDecimal originalPrice,
            boolean isVegetarian,
            boolean isVegan,
            boolean isSpicy,
            int prepTime,
            int calories,
            int sortOrder
    ) {}
}