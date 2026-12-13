# Food Delivery App - Spring Boot with Redis & Kafka

A comprehensive food delivery application (like Swiggy/Zomato) demonstrating real-world use cases of **Redis** for caching and **Apache Kafka** for event-driven architecture.

## 🏗️ Architecture Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│ Spring Boot │────▶│   Redis     │
│  (Browser)  │     │  Application │     │  (Cache)    │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Kafka     │
                    │  (Events)   │
                    └──────┬──────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌──────────┐    ┌──────────┐    ┌──────────┐
    │Order Svc │    │Payment Svc│   │Delivery  │
    │          │    │          │   │  Svc     │
    └──────────┘    └──────────┘    └──────────┘
```

## 🚀 Quick Start

### Prerequisites

- Java 17+
- Maven 3.8+
- Docker & Docker Compose

### 1. Start Infrastructure (Redis & Kafka)

```bash
docker-compose up -d
```

This starts:
- **Redis** on port `6379`
- **Kafka** on port `9092` (with Zookeeper on 2181)
- **Kafka UI** on port `8081` - http://localhost:8081
- **Redis Commander** on port `8082` - http://localhost:8082

### 2. Build & Run Application

```bash
# Build
mvn clean package -DskipTests

# Run
mvn spring-boot:run
```

Or run the JAR:
```bash
java -jar target/food-delivery-1.0.0.jar
```

### 3. Access Application

- **Web UI**: http://localhost:8081/api/web/
- **API Base**: http://localhost:8081/api
- **H2 Console**: http://localhost:8081/api/h2-console (PostgreSQL is configured by default)
- **Actuator**: http://localhost:8081/api/actuator/health

## 🎯 Key Features Demonstrated

### Redis Use Cases
| Feature | Redis Pattern | TTL |
|---------|--------------|-----|
| Shopping Cart | Hash + String | 30 min |
| Restaurant List | Cache Aside | 6 hours |
| Menu Items | Cache Aside | 6 hours |
| User Sessions | String | 2 hours |
| Order Cache | Cache Aside | 1 hour |

### Kafka Use Cases
| Event | Topic | Consumers |
|-------|-------|-----------|
| Order Created | `food-delivery.orders` | Notification, Payment, Delivery |
| Order Updated | `food-delivery.orders` | Notification, Restaurant |
| Order Cancelled | `food-delivery.orders` | Notification, Payment, Inventory |
| Payment Processed | `food-delivery.payments` | Notification, Order |
| Delivery Assigned | `food-delivery.deliveries` | Notification, Partner App |

## 📱 Application Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | `/api/web/` | Restaurant discovery |
| Restaurant Detail | `/api/web/restaurants/{id}` | Menu browsing |
| Cart | `/api/web/cart` | Redis-cached cart |
| Checkout | `/api/web/checkout` | Order placement |
| Orders | `/api/web/orders` | Order history |
| Order Detail | `/api/web/orders/{id}` | Tracking & details |
| Live Tracking | `/api/web/tracking/{orderNumber}` | Delivery tracking |
| Admin Dashboard | `/api/web/admin/dashboard` | Metrics & monitoring |
| Partner Dashboard | `/api/web/partner/dashboard` | Delivery partner view |

## 🔧 Configuration

### Application Properties (`application.yml`)

```yaml
spring:
  data:
    redis:
      host: localhost
      port: 6379
  kafka:
    bootstrap-servers: localhost:9092
```

### Kafka Topics (Auto-created)
- `food-delivery.orders` (3 partitions)
- `food-delivery.payments` (3 partitions)
- `food-delivery.deliveries` (3 partitions)
- `food-delivery.notifications` (3 partitions)

## 🧪 Testing the Flow

### 1. Browse Restaurants
```bash
curl http://localhost:8081/api/restaurants
```

### 2. Add to Cart (uses Redis)
```bash
curl -X POST http://localhost:8081/api/cart/items \
  -H "Content-Type: application/json" \
  -H "X-User-Id: 1" \
  -d '{"menuItemId": 1, "quantity": 2}'
```

### 3. View Cart (from Redis cache)
```bash
curl http://localhost:8081/api/cart -H "X-User-Id: 1"
```

### 4. Place Order (triggers Kafka events)
```bash
curl -X POST http://localhost:8081/api/orders \
  -H "Content-Type: application/json" \
  -H "X-User-Id: 1" \
  -d '{
    "deliveryAddress": {
      "addressLine1": "123 Main St",
      "city": "Bangalore",
      "state": "Karnataka",
      "postalCode": "560001",
      "contactName": "John Doe",
      "contactPhone": "9876543210"
    },
    "paymentMethod": "CASH_ON_DELIVERY"
  }'
```

### 5. Check Kafka Events
Visit **Kafka UI** at http://localhost:8081 to see events flowing through topics.

### 6. Monitor Redis
Visit **Redis Commander** at http://localhost:8082 to inspect cached carts, restaurants, etc.

## 📊 Monitoring Endpoints

```bash
# Health check
curl http://localhost:8081/api/actuator/health

# Metrics
curl http://localhost:8081/api/actuator/metrics

# Redis cache stats (via Admin Dashboard)
```

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f kafka
docker-compose logs -f redis

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Restart specific service
docker-compose restart kafka
```

## 🔍 Key Implementation Details

### Redis Caching Strategy
```java
@Cacheable(value = "restaurants", key = "#id")
public RestaurantDto getRestaurantById(Long id) { ... }

@Repository
public class CartRepository {
    // Uses RedisTemplate with 30min TTL
    // Keys: "cart:{cartId}", "user:cart:{userId}"
}
```

### Kafka Event Production
```java
@Component
public class OrderEventProducer {
    public void sendOrderCreatedEvent(OrderDto order) {
        OrderCreatedEvent event = OrderCreatedEvent.from(order);
        kafkaTemplate.send(ordersTopic, order.getOrderNumber(), event);
    }
}
```

### Kafka Event Consumption
```java
@Component
public class OrderEventConsumer {
    @KafkaListener(topics = "${app.kafka.topics.orders}")
    public void consumeOrderEvent(@Payload OrderEvent event) {
        // Process events asynchronously
        notificationService.sendOrderConfirmation(event.getOrder());
    }
}
```

## 📁 Project Structure

```
src/main/java/com/example/fooddelivery/
├── config/          # Redis, Kafka, Async configuration
├── controller/      # REST & Web controllers
├── consumer/        # Kafka event consumers
├── dto/             # Data transfer objects
├── event/           # Kafka event classes
├── model/           # JPA entities & domain models
├── producer/        # Kafka event producers
├── repository/      # JPA & Redis repositories
├── service/         # Business logic services
└── FoodDeliveryApplication.java
```

```
src/main/resources/
├── static/
│   ├── css/
│   │   └── style.css          # Custom design system (scoped classes)
│   └── js/
│       └── app.js             # Main client-side logic
└── templates/
    ├── layout.html            # Base layout with navbar/footer
    ├── index.html             # Home page
    ├── restaurant-detail.html # Restaurant menu
    ├── cart.html              # Shopping cart
    ├── checkout.html          # Order placement
    ├── orders.html            # Order history
    ├── order-detail.html      # Order tracking
    ├── tracking.html          # Live delivery tracking
    ├── admin/dashboard.html   # Admin metrics
    └── partner/dashboard.html # Delivery partner view
```

## 🎓 Learning Outcomes

This project demonstrates:

1. **Redis as Cache Layer**
   - Shopping cart persistence with TTL
   - Restaurant/menu caching for read-heavy operations
   - Session management
   - Cache invalidation strategies

2. **Kafka for Event-Driven Architecture**
   - Order lifecycle events
   - Payment processing events
   - Delivery assignment events
   - Notification fan-out pattern
   - Dead letter queue handling (configurable)

3. **Spring Boot Best Practices**
   - Layered architecture
   - DTO pattern for API contracts
   - Validation & error handling
   - Async processing with `@Async`
   - Caching with `@Cacheable`
   - OpenAPI/Swagger ready

4. **Real-world Food Delivery Patterns**
   - Cart → Order conversion
   - Payment integration flow
   - Delivery tracking
   - Multi-role dashboards (Admin, Partner, Customer)

5. **Scalable CSS Architecture**
   - **Scoped component classes** (`.fd-btn`, `.fd-badge`, `.fd-card`, `.fd-table`, `.fd-navbar`, `.fd-modal`, `.fd-toast`, `.fd-form-control`)
   - **Bootstrap compatibility** - original classes (`.btn`, `.badge`, `.table`, etc.) work alongside scoped classes
   - **CSS Custom Properties** for theming (colors, spacing, shadows, radii, transitions)
   - **No global Bootstrap overrides** - prevents conflicts and unexpected behavior
   - **Design tokens** in `:root` for consistent theming

## 🎨 UI / CSS Architecture

### Design System (`src/main/resources/static/css/style.css`)

The project uses a **scoped CSS methodology** to avoid conflicts with Bootstrap:

| Component | Bootstrap Class | Scoped Class | Description |
|-----------|-----------------|--------------|-------------|
| Buttons | `.btn`, `.btn-primary` | `.fd-btn`, `.fd-btn-primary` | Gradient buttons with shadows |
| Badges | `.badge`, `.badge-success` | `.fd-badge`, `.fd-badge-success` | Pill-shaped status indicators |
| Cards | `.card` | `.fd-card` | Elevated cards with hover effects |
| Tables | `.table`, `.table-hover` | `.fd-table`, `.fd-table-hover` | Styled data tables |
| Forms | `.form-control`, `.form-label` | `.fd-form-control`, `.fd-form-label` | Styled form inputs |
| Navbar | `.navbar` | `.fd-navbar` | Glassmorphism header |
| Modals | `.modal` | `.fd-modal` | Rounded, shadowed dialogs |
| Toasts | `.toast` | `.fd-toast` | Notification toasts |

### CSS Custom Properties (Design Tokens)

```css
:root {
  --color-primary: #e84545;
  --color-primary-dark: #d13434;
  --color-success: #38a169;
  --color-warning: #d69e2e;
  --color-danger: #e53e3e;
  
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
  
  --radius: 0.5rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;
  
  --transition-fast: 150ms ease;
  --transition: 200ms ease;
}
```

### Why Scoped Classes?

**Problem**: Original `style.css` globally overrode Bootstrap classes (`.btn`, `.badge`, `.card`, `.table`, `.navbar`, `.modal`, `.toast`), causing:
- Broken Bootstrap components
- Unexpected styling conflicts
- Difficult debugging

**Solution**: Scoped classes (`.fd-*`) coexist with Bootstrap:
```css
/* Both work - backward compatible */
.btn, .fd-btn { ... }
.badge, .fd-badge { ... }
.table th, .fd-table th { ... }
```

### Usage in Templates

```html
<!-- Use standard Bootstrap (existing templates) -->
<button class="btn btn-primary">Order</button>
<span class="badge bg-success">Delivered</span>
<table class="table table-hover">...</table>

<!-- Or use scoped classes (new components) -->
<button class="fd-btn fd-btn-primary">Order</button>
<span class="fd-badge fd-badge-success">Delivered</span>
<table class="fd-table fd-table-hover">...</table>
```

### Fixed Issues

- ✅ Navbar glassmorphism without breaking dropdowns
- ✅ Buttons with gradients while keeping `.btn-outline-*` working
- ✅ Cards with custom shadows while preserving `.card-header`/`.card-footer`
- ✅ Form inputs with focus rings while keeping validation styles
- ✅ Tables with custom headers while `.table-striped`/`.table-hover` work
- ✅ Modals/Toasts with custom styling without breaking Bootstrap JS

## 🛠️ Troubleshooting

### Kafka Connection Issues
```bash
# Check Kafka is healthy
docker-compose ps

# View Kafka logs
docker-compose logs kafka | grep -i "started"

# Verify topics
docker exec food-delivery-kafka kafka-topics --list --bootstrap-server localhost:9092
```

### Redis Connection Issues
```bash
# Test Redis connection
docker exec food-delivery-redis redis-cli ping

# Check Redis memory
docker exec food-delivery-redis redis-cli info memory
```

### Application Won't Start
```bash
# Check port conflicts
netstat -an | grep -E "(8081|6379|9092)"

# Run with debug logging
mvn spring-boot:run -Dspring-boot.run.arguments="--logging.level.com.example.fooddelivery=DEBUG"
```

## 📝 License

MIT License - Feel free to use for learning and development.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

**Built with ❤️ using Spring Boot 3, Redis, and Apache Kafka**
