# Food Delivery App - Migration & Fixes Summary

## Overview
This document summarizes all changes made to migrate the Food Delivery application from H2 to PostgreSQL, fix serialization issues, and resolve configuration problems.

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
spring.datasource.password=77667766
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
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/public/**", "/h2-console/**", "/web/**").permitAll()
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
- Configured public access for `/web/**` endpoints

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

### 5.1 WebController.java
**File:** `src/main/java/com/example/fooddelivery/controller/WebController.java`
```java
@Controller
@RequestMapping("/web")  // Added this
@RequiredArgsConstructor
public class WebController {
```
- Added `@RequestMapping("/web")` to prevent route conflicts with OrderController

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
server.port=8081
server.servlet.context-path=/api
```
- Changed from 8080 to 8081 to avoid conflicts

---

## 9. Access URLs

| Endpoint | URL |
|----------|-----|
| Homepage | http://localhost:8081/api/web/ |
| Restaurant Detail | http://localhost:8081/api/web/restaurants/{id} |
| Cart | http://localhost:8081/api/web/cart |
| Checkout | http://localhost:8081/api/web/checkout |
| Orders | http://localhost:8081/api/web/orders |
| Order Detail | http://localhost:8081/api/web/orders/{id} |
| Tracking | http://localhost:8081/api/web/tracking/{orderNumber} |
| Actuator | http://localhost:8081/api/actuator |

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
cd "M:\java projects\Redis_Kafka"

# Run
mvn spring-boot:run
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