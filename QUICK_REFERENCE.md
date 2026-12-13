# Quick Reference - Key Files Modified

## Configuration Files
| File | Purpose |
|------|---------|
| `src/main/resources/application.properties` | Main config (PostgreSQL, Redis, Kafka, Server) |
| `pom.xml` | Dependencies (PostgreSQL driver) |

## Security
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/config/SecurityConfig.java` | BCryptPasswordEncoder bean, Security filter chain |

## Redis & Caching
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/config/RedisConfig.java` | CacheManager with Jackson JSON serializer (@Primary) |

## Controllers
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/controller/WebController.java` | Thymeleaf web endpoints (@RequestMapping("/web")) |
| `src/main/java/com/example/fooddelivery/controller/OrderController.java` | REST API for orders (@RequestMapping("/orders")) |

## Models (Entities) - All implement Serializable
| File | Key Annotations |
|------|-----------------|
| `Restaurant.java` | @JsonIgnore on menuItems, @EqualsAndHashCode(exclude="menuItems") |
| `MenuItem.java` | @JsonIgnore on restaurant, @EqualsAndHashCode(exclude="restaurant") |
| `User.java` | @EqualsAndHashCode(exclude={"addresses","orders"}) |
| `Address.java` | @EqualsAndHashCode(exclude="user") |
| `Order.java` | @EqualsAndHashCode(exclude={"user","restaurant","items","payment","delivery"}) |
| `OrderItem.java` | @EqualsAndHashCode(exclude={"order","menuItem"}) |
| `Payment.java` | @EqualsAndHashCode(exclude="order") |
| `Delivery.java` | @EqualsAndHashCode(exclude={"order","deliveryPartner"}) |
| `Cart.java` | No relationships (non-entity) |

## DTOs - All implement Serializable
| File |
|------|
| `RestaurantDto.java` |
| `MenuItemDto.java` |
| `OrderDto.java` |
| `PaymentDto.java` |
| `DeliveryDto.java` |
| `CartDto.java` |
| `CartItemDto.java` |
| `DeliveryAddressDto.java` |
| `OrderItemDto.java` |

## Kafka Events (New)
| File |
|------|
| `OrderCreatedEvent.java` |
| `OrderUpdatedEvent.java` |
| `OrderCancelledEvent.java` |
| `PaymentProcessedEvent.java` |
| `DeliveryAssignedEvent.java` |

## Data Initialization
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/config/DataInitializer.java` | Seeds data on first run only |

## Key Annotations Used
```java
// For entities with bidirectional relationships
@JsonIgnore
@EqualsAndHashCode(exclude = {"fieldName"})
@ToString(exclude = {"fieldName"})
implements Serializable

// For DTOs
implements Serializable

// For CacheManager
@Primary
```

## Common Commands
```bash
# Run application
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17.0.1"
cd "M:\java projects\Redis_Kafka"
mvn spring-boot:run

# Check if port is in use
netstat -ano | findstr :8081

# Kill process on port
taskkill /F /PID <PID>
```

## Verification Checklist
- [ ] PostgreSQL running on localhost:5432
- [ ] Schema `food_delivery` exists
- [ ] Redis running on localhost:6379
- [ ] Kafka running on localhost:9092
- [ ] Java 17 set as JAVA_HOME
- [ ] App starts without serialization errors
- [ ] UI accessible at http://localhost:8081/api/web/
- [ ] Data persists across restarts (ddl-auto=update)