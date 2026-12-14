# Food Delivery App - Migration & Fixes Summary

## Overview
This document summarizes all changes made to migrate the Food Delivery application from H2 to PostgreSQL, fix serialization issues, resolve configuration problems, and add a React frontend.

---

## 1. Configuration Changes

### 1.1 application.yml → application.properties
**File:** `src/main/resources/application.properties` (new)
**Action:** Converted YAML to properties format

### 1.2 PostgreSQL Configuration
**File:** `src/main/resources/application.properties`
```properties
# Database Configuration (PostgreSQL)
spring.datasource.url=jdbc:postgresql://localhost:5432/postgres
spring.datasource.driver-class-name=org.postgresql.Driver
spring.datasource.username=postgres
# Configure the database password through local, untracked configuration.
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.default_schema=food_delivery
```

**Key Changes:**
- Changed from H2 to PostgreSQL
- Set schema to `food_delivery`
- Changed `ddl-auto=create` → `update` (preserves data on restart)

### 1.3 Maven Dependencies
**File:** `pom.xml`
```xml
<!-- Database -->
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```
- Removed H2 dependency
- Added PostgreSQL driver

---

## 2. Security Configuration

### 2.1 SecurityConfig.java (NEW)
**File:** `src/main/java/com/example/fooddelivery/config/SecurityConfig.java`
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/public/**", "/h2-console/**", "/restaurants/**", "/cart/**", "/orders/**", "/deliveries/**", "/payments/**").permitAll()
                .anyRequest().authenticated()
            )
            .headers(headers -> headers
                .frameOptions(frame -> frame.disable())
            );
        return http.build();
    }
}
```
- Added `BCryptPasswordEncoder` bean (fixes PasswordEncoder injection issue)
- Configured CORS for React frontend (localhost:3000, 5173)
- Configured public access for REST API endpoints

---

## 3. Serialization Fixes

### 3.1 Root Cause
`java.io.NotSerializableException` when caching entities/DTOs to Redis due to:
- Bidirectional relationships causing circular references
- Missing `Serializable` interface implementation

### 3.2 Entity Fixes
**Files Modified:**
| File | Changes |
|------|---------|
| `Restaurant.java` | Added `implements Serializable`, `@JsonIgnore` on `menuItems` |
| `MenuItem.java` | Added `implements Serializable`, `@JsonIgnore` on `restaurant` |
| `User.java` | Added `@EqualsAndHashCode(exclude = {"addresses", "orders"})`, `@ToString(exclude = {"addresses", "orders"})` |
| `Address.java` | Added `@EqualsAndHashCode(exclude = {"user"})`, `@ToString(exclude = {"user"})` |
| `Order.java` | Added `@EqualsAndHashCode(exclude = {"user", "restaurant", "items", "payment", "delivery"})`, `@ToString(exclude = {...})` |
| `OrderItem.java` | Added `@EqualsAndHashCode(exclude = {"order", "menuItem"})`, `@ToString(exclude = {"order", "menuItem"})` |
| `Payment.java` | Added `@EqualsAndHashCode(exclude = {"order"})`, `@ToString(exclude = {"order"})` |
| `Delivery.java` | Added `@EqualsAndHashCode(exclude = {"order", "deliveryPartner"})`, `@ToString(exclude = {"order", "deliveryPartner"})` |
| `Restaurant.java` | Added `@EqualsAndHashCode(exclude = {"menuItems"})`, `@ToString(exclude = {"menuItems"})` |
| `MenuItem.java` | Added `@EqualsAndHashCode(exclude = {"restaurant"})`, `@ToString(exclude = {"restaurant"})` |

### 3.3 DTO Fixes
All DTOs now implement `Serializable`:
- `RestaurantDto`
- `MenuItemDto`
- `OrderDto`
- `PaymentDto`
- `DeliveryDto`
- `CartDto`
- `CartItemDto`
- `DeliveryAddressDto`
- `OrderItemDto`

---

## 4. Redis Configuration

### 4.1 RedisConfig.java
**File:** `src/main/java/com/example/fooddelivery/config/RedisConfig.java`
```java
@Bean
@Primary
public CacheManager cacheManager(RedisConnectionFactory connectionFactory, ObjectMapper redisObjectMapper) {
    // Jackson2JsonRedisSerializer for JSON serialization
}
```
- Added `@Primary` annotation to ensure Jackson serializer is used
- Uses `Jackson2JsonRedisSerializer` instead of default JDK serializer

---

## 5. Controller Route Fixes

### 5.1 WebController.java (Removed)
- **Removed** Thymeleaf WebController entirely (replaced by React frontend)

---

## 6. Kafka Event Classes (NEW)

Created missing event classes referenced in Kafka configuration:
- `OrderCreatedEvent.java`
- `OrderUpdatedEvent.java`
- `OrderCancelledEvent.java`
- `PaymentProcessedEvent.java`
- `DeliveryAssignedEvent.java`

**Location:** `src/main/java/com/example/fooddelivery/event/`

---

## 7. Data Initialization

### 7.1 DataInitializer.java
- Checks `userRepository.count() > 0` before seeding
- Only runs on first startup
- Seeds: 6 users, 5 restaurants, 40+ menu items, 2 addresses

---

## 8. Port Configuration

### 8.1 Server Port
**File:** `src/main/resources/application.properties`
```properties
server.port=8083
server.servlet.context-path=/api
```
- Changed to 8083 to use the configured Spring Boot API port

---

## 9. Access URLs

| Endpoint | URL |
|----------|-----|
| Homepage (React) | http://localhost:3000/ |
| API Base | http://localhost:8083/api |
| Restaurants | http://localhost:8083/api/restaurants |
| Cart | http://localhost:8083/api/cart |
| Orders | http://localhost:8083/api/orders |
| Actuator | http://localhost:8083/api/actuator |

---

## 10. Database Schema

Created in PostgreSQL `food_delivery` schema:
- `users` - User accounts (CUSTOMER, RESTAURANT_OWNER, DELIVERY_PARTNER, ADMIN)
- `addresses` - User delivery addresses
- `restaurants` - Restaurant information
- `menu_items` - Menu items per restaurant
- `orders` - Customer orders
- `order_items` - Order line items
- `payments` - Payment records
- `deliveries` - Delivery tracking

All tables have proper foreign key constraints.

---

## 11. How to Run

```bash
# Set Java 17
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17.0.1"

# Navigate to project
cd "M:\java projects\Github\Food-Delivery"

# Terminal 1 - Start Infrastructure
docker-compose up -d

# Terminal 2 - Run Backend
mvn spring-boot:run

# Terminal 3 - Run Frontend
cd food-delivery-ui
npm run dev
```

---

## 12. Prerequisites

1. **PostgreSQL** running on localhost:5432
   - Database: `postgres`
   - User: `postgres`
   - Password: `77667766`
   - Schema: `food_delivery` (create manually: `CREATE SCHEMA food_delivery;`)

2. **Redis** running on localhost:6379

3. **Kafka** running on localhost:9092

4. **Java 17** (JDK 17.0.1+)

5. **Maven** 3.10+

6. **Node.js 18+** (for React frontend)

---

## 13. React Frontend (JavaScript + Vite)

### 13.1 Overview
Created a complete React 18 frontend with JavaScript, Vite, Tailwind CSS, and Framer Motion as a modern SPA alternative to the Thymeleaf server-rendered UI.

### 13.2 Technology Stack
- **React 18** with JavaScript (no TypeScript)
- **Vite** for fast development and building
- **Tailwind CSS** for styling with custom design tokens
- **Framer Motion** for animations
- **React Router v6** for routing
- **Zustand** for state management
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **date-fns** for date formatting

### 13.3 Project Structure
```
food-delivery-ui/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/           # Reusable UI components (Button, Card, Input, Modal, Badge, Skeleton)
│   │   ├── Navbar.jsx
│   │   ├── CartSidebar.jsx
│   │   ├── Footer.jsx
│   │   └── RestaurantCard.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── RestaurantListPage.jsx
│   │   ├── RestaurantDetailPage.jsx
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── OrdersPage.jsx
│   │   ├── OrderDetailPage.jsx
│   │   ├── TrackingPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── store/
│   │   └── index.js      # Zustand stores (cart, user, UI)
│   ├── services/
│   │   └── api.js        # Axios API service with interceptors
│   ├── types/
│   │   └── index.js      # JSDoc type definitions
│   ├── utils/
│   │   └── helpers.js    # Utility functions
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
```

### 13.4 Key Features Implemented

#### Pages
- **Home** - Hero section, cuisine categories, popular restaurants, features
- **Restaurant List** - Search, filter by cuisine, sort, grid/list view
- **Restaurant Detail** - Menu with categories, add to cart, item details
- **Cart** - Quantity management, price breakdown, promo code
- **Checkout** - Address selection, payment methods (UPI, Cards, Wallet, Net Banking, COD), order summary
- **Orders** - Tabbed view (All/Active/Past), status timeline
- **Order Detail** - Full order info, progress tracker, delivery/payment details
- **Tracking** - Live order tracking, delivery partner info, map placeholder
- **NotFound** - Friendly 404 page

#### UI Components
- Button (variants: primary, secondary, outline, ghost, danger)
- Input/Textarea with validation
- Card (variants: default, hover, gradient-border)
- Badge (variants: default, success, warning, danger, info, primary)
- Modal with animations
- Skeleton loaders
- Portal for modals

#### Animations
- Page transitions with Framer Motion
- Micro-interactions (hover, tap, loading states)
- Staggered list animations
- Progress indicators
- Cart sidebar slide-in

#### State Management
- **Cart Store** - Synchronized with the backend cart API, cross-restaurant handling
- **User Store** - Addresses, user info
- **UI Store** - Loading, search, filters

### 13.5 Spring Boot Integration
- Added CORS configuration in `SecurityConfig.java` for `http://localhost:3000` and `http://localhost:5173`
- API service connects to existing REST endpoints at `/api/*`
- Vite proxy configured for seamless development (`vite.config.js`)

### 13.6 Access URLs
| Frontend | URL |
|----------|-----|
| React (Client-side SPA) | http://localhost:3000/ |
| Spring Boot API | http://localhost:8083/api |

### 13.7 Commands
```bash
# Run React frontend
cd food-delivery-ui
npm install
npm run dev

# Build for production
npm run build
```

### 13.8 Documentation
- `REACT_FRONTEND_SUMMARY.md` - Detailed React frontend documentation
- `README.md` - Updated with both frontend options
- `QUICK_REFERENCE.md` - Updated with React frontend files

---

## 14. Infrastructure (Docker Compose)

### 14.1 Services
| Container | Image | Ports | Purpose | Health Check |
|-----------|-------|-------|---------|--------------|
| **redis** | redis:7-alpine | 6379 | Core caching | redis-cli ping |
| **zookeeper** | confluentinc/cp-zookeeper:7.5.0 | 2181 | Kafka coordination | echo stat |
| **kafka** | confluentinc/cp-kafka:7.5.0 | 9092, 9101 | Event streaming | kafka-broker-api-versions |
| **kafka-ui** | provectuslabs/kafka-ui:latest | 8081 | Kafka monitoring | HTTP |
| **redis-commander** | rediscommander/redis-commander:latest | 8082 | Redis monitoring | HTTP |

### 14.2 Fixed Health Checks
- **Kafka**: Uses `kafka-broker-api-versions --bootstrap-server localhost:9092` (via CMD-SHELL)
- **Redis Commander**: Uses Node.js HTTP check on localhost:8081

### 14.3 Commands
```bash
# Start all infrastructure
docker-compose up -d

# View logs
docker-compose logs -f kafka
docker-compose logs -f redis

# Stop all
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

---

## 15. Current UI/API Integration Progress (2026-12-14)

### Runtime configuration
- Backend: Spring Boot, JDK 17, configured for `http://localhost:8083/api`.
- Frontend: React/Vite configured for `http://localhost:3000`; Vite proxies `/api` to port 8083.
- The frontend uses the development user header `X-User-Id: 2`.
- The UI uses Tailwind CSS and project-local reusable components. The shadcn/ui package itself is not configured as a dependency.
- Flyway is configured for the `food_delivery` schema and applies versioned migrations at backend startup.

### Live integration coverage
The following flows were exercised against the running backend and displayed in the UI:
- Restaurant list, city, search, cuisine filters, restaurant detail, menu, categories, and category-filtered menu items.
- Cart read/add/update/remove/clear and cart/checkout totals.
- Order create/list/detail, repeated order-ID reads, order-number lookup, tracking, and cancellation.
- Cart and order tax totals use 5% tax rounded to two decimal places. The tested ₹240 cart item with ₹29 delivery fee totals ₹281.

One approved COD integration test order was created and cancelled: `ORD-302FE413` (order ID 2). It is retained in the database as a cancelled test record; no payment was captured, and no additional order was created. The user cart was subsequently cleared through the cart API and verified empty.

### Fixes made during integration
- Added a builder default for the order discount to prevent order-creation null arithmetic.
- Made missing delivery coordinates safe by using fallback coordinates.
- Removed the problematic cache on order-ID reads that could deserialize DTOs as untyped maps.
- Aligned cart tax calculation with order tax calculation.
- Prevented checkout's empty-cart navigation from pre-empting the order success state.
- Corrected nested order-card links and cancelled-order progress display.
- On the order detail page, unpaid or non-completed payment totals are labeled **Order Total**, not **Total Paid**.
- Added cart hydration state so direct checkout navigation waits for the backend cart before redirecting an empty cart.
- Cancellation now reconciles linked delivery and unsettled payment states, including repeat cancellation of an already-cancelled order.
- COD payments now start pending and settle when delivery completes; refunds validate and accumulate refunded amounts.
- Added route-contract and focused payment, delivery, and order-cancellation service tests.
- Added Flyway migrations `V1`, `V2`, and `V3` to extend PostgreSQL delivery, payment, and order-payment status constraints to allow cancellation states.

### Verification
- Full `mvn -q clean test` passed with JDK 17, including the latest cancellation/payment/delivery tests.
- `npm.cmd run lint` and `npm.cmd run build` passed.
- Read-only smoke requests to the running UI, restaurants, user cart (`X-User-Id: 2`), user orders, and order 2 returned HTTP 200; the cart was empty.
- Mocked browser flows verified checkout success UI and cancellation confirmation/success state. The live order-detail page was then refreshed and showed the repaired cancellation state.
- Flyway migrations V1-V3 applied after backend restarts, and a live cancellation retry successfully reconciled the retained cancelled order. Re-reading order 2 confirmed order, payment, and delivery are all `CANCELLED`; the cart remains empty. No new order or payment was created.

### Known follow-up items
- Remaining endpoint-by-endpoint coverage and UI acceptance checks are listed in [UI_BACKEND_TEST_PLAN.md](./UI_BACKEND_TEST_PLAN.md).
- The next API test is `GET /cart/{cartId}` using a disposable isolated cart fixture; see the test plan for setup, assertions, cleanup, and subsequent tests.
- Some externally hosted Unsplash images may be blocked by the browser (ORB). React Router also logs non-blocking future-version warnings.
- The browser is on the live order-detail URL `/orders/2`, showing the order, payment, and delivery as cancelled.