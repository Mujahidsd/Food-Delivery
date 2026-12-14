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
- Node.js 18+ (for React frontend)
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
# Set Java 17
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17.0.1"

# Build
mvn clean package -DskipTests

# Run (port 8083)
mvn spring-boot:run
```

Or run the JAR:
```bash
java -jar target/food-delivery-1.0.0.jar
```

### 3. Run React Frontend

```bash
# Navigate to React frontend directory
cd food-delivery-ui

# Install dependencies
npm install

# Start development server (port 3000)
npm run dev
```

### 4. Access Application

| Frontend | URL |
|----------|-----|
| **React SPA** | http://localhost:3000/ |
| **Spring Boot API** | http://localhost:8083/api |
| **Kafka UI** | http://localhost:8081 |
| **Redis Commander** | http://localhost:8082 |

---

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

---

## 📱 Application Pages (React)

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Restaurant discovery |
| Restaurant List | `/restaurants` | Search, filter, sort |
| Restaurant Detail | `/restaurants/:id` | Menu browsing |
| Cart | `/cart` | Redis-cached cart |
| Checkout | `/checkout` | Order placement |
| Orders | `/orders` | Order history |
| Order Detail | `/orders/:id` | Tracking & details |
| Live Tracking | `/tracking/:orderNumber` | Delivery tracking |
| Not Found | `*` | Friendly 404 page |

---

## 🔧 Configuration

### Application Properties (`application.properties`)

```properties
server.port=8083
server.servlet.context-path=/api

# Redis
spring.data.redis.host=localhost
spring.data.redis.port=6379

# Kafka
spring.kafka.bootstrap-servers=localhost:9092

# Database (PostgreSQL)
spring.datasource.url=jdbc:postgresql://localhost:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=77667766
spring.jpa.hibernate.ddl-auto=update
```

### Kafka Topics (Auto-created)
- `food-delivery.orders` (3 partitions)
- `food-delivery.payments` (3 partitions)
- `food-delivery.deliveries` (3 partitions)
- `food-delivery.notifications` (3 partitions)

---

## 🧪 Testing the Flow

### 1. Browse Restaurants
```bash
curl http://localhost:8083/api/restaurants
```

### 2. Add to Cart (uses Redis)
```bash
curl -X POST http://localhost:8083/api/cart/items \
  -H "Content-Type: application/json" \
  -H "X-User-Id: 2" \
  -d '{"menuItemId": 1, "quantity": 2}'
```

### 3. View Cart (from Redis cache)
```bash
curl http://localhost:8083/api/cart -H "X-User-Id: 2"
```

### 4. Place Order (triggers Kafka events)
```bash
curl -X POST http://localhost:8083/api/orders \
  -H "Content-Type: application/json" \
  -H "X-User-Id: 2" \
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

---

## 📊 Monitoring Endpoints

```bash
# Health check
curl http://localhost:8083/api/actuator/health

# Metrics
curl http://localhost:8083/api/actuator/metrics
```

---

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

---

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

---

## 📁 Project Structure

```
src/main/java/com/example/fooddelivery/
├── config/          # Redis, Kafka, Async, Security configuration
├── controller/      # REST controllers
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
food-delivery-ui/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/           # Reusable UI components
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
│   │   └── index.js      # Zustand stores
│   ├── services/
│   │   └── api.js        # API service layer
│   ├── types/
│   │   └── index.js      # JSDoc type definitions
│   ├── utils/
│   │   └── helpers.js    # Utility functions
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
```

---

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

5. **React Frontend (Modern SPA)**
   - React 18 with JavaScript + Vite
   - Tailwind CSS for styling
   - Framer Motion for animations
   - Zustand for state management
   - Axios for API calls
   - Responsive, accessible design

## ✅ Latest Integration Verification (2026-12-14)

The React frontend is configured for port **3000** and proxies API requests to the Spring Boot backend on port **8083**. The backend has been tested with JDK 17.

Live integration checks covered restaurant discovery and filtering, menus, cart mutations and totals, and order creation, lookup, tracking, and cancellation. The focused backend test suite passed (`mvn -q test`); frontend lint and production build passed (`npm.cmd run lint`, `npm.cmd run build`).

The cart was cleared and its empty state verified. One explicitly approved COD test order, `ORD-302FE413`, remains persisted with status `CANCELLED`; no payment was captured. Its delivery record still reports `ASSIGNED` and its COD payment record reports `PROCESSING`, which are known backend inconsistencies. See [CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md) for completed work and [UI_BACKEND_TEST_PLAN.md](./UI_BACKEND_TEST_PLAN.md) for the endpoint-by-endpoint test checklist.

---

## ⚛️ React Frontend Architecture

### Tech Stack
- **React 18** with JavaScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router v6** for routing
- **Zustand** for state management
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **date-fns** for date formatting

### Project Structure
```
food-delivery-ui/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/           # Reusable UI components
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
│   │   └── index.js      # Zustand stores
│   ├── services/
│   │   └── api.js        # API service layer
│   ├── types/
│   │   └── index.js      # JSDoc type definitions
│   ├── utils/
│   │   └── helpers.js    # Utility functions
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
```

### Key Features

#### Pages
- **Home** - Hero section, cuisine categories, popular restaurants, features
- **Restaurant List** - Search, filter by cuisine, sort, grid/list view
- **Restaurant Detail** - Menu with categories, add to cart, item details
- **Cart** - Quantity management, price breakdown, promo code
- **Checkout** - Address selection, payment methods (UPI, Cards, Wallet, Net Banking, COD), order summary
- **Orders** - Tabbed view (All/Active/Past), status timeline
- **Order Detail** - Full order info, progress tracker, delivery/payment details
- **Tracking** - Live order tracking, delivery partner info, map placeholder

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
- **Cart Store** - Synchronized with the backend cart API
- **User Store** - Addresses, user info
- **UI Store** - Loading, search, filters

### Configuration

#### API Proxy (vite.config.js)
```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8083',
      changeOrigin: true,
    },
  },
}
```

#### CORS (Spring Boot SecurityConfig)
Configured for `http://localhost:3000` and `http://localhost:5173`

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly interactions
- Optimized for all screen sizes

### Accessibility
- Semantic HTML
- ARIA labels and roles
- Keyboard navigation
- Focus indicators
- Color contrast compliance
- Screen reader support

---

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
netstat -an | grep -E "(8083|6379|9092)"

# Kill process on port
taskkill /F /PID <PID>

# Run with debug logging
mvn spring-boot:run -Dspring-boot.run.arguments="--logging.level.com.example.fooddelivery=DEBUG"
```

---

## 📝 License

MIT License - Feel free to use for learning and development.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

**Built with ❤️ using Spring Boot 3, Redis, Apache Kafka, React 18, Vite, and Tailwind CSS**