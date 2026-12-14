# Quick Reference - Key Files Modified

## Configuration Files
| File | Purpose |
|------|---------|
| `src/main/resources/application.properties` | PostgreSQL, Redis, Kafka, Flyway, and server port 8083 |
| `pom.xml` | Spring Boot, PostgreSQL, Flyway, Redis, Kafka, and test dependencies |

### Database migrations
| File | Purpose |
|------|---------|
| `src/main/resources/db/migration/V1__allow_cancelled_delivery_status.sql` | Adds `CANCELLED` to the delivery status constraint |
| `src/main/resources/db/migration/V2__allow_cancelled_payment_status.sql` | Adds cancellation/refund values to the payment status constraint |
| `src/main/resources/db/migration/V3__allow_cancelled_order_payment_status.sql` | Adds cancellation/refund values to the order payment-status constraint |

## Security
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/config/SecurityConfig.java` | BCryptPasswordEncoder bean, Security filter chain, CORS config for React |

## Redis & Caching
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/config/RedisConfig.java` | CacheManager with Jackson JSON serializer (@Primary) |

## Controllers
| File | Purpose |
|------|---------|
| `src/main/java/com/example/fooddelivery/controller/RestaurantController.java` | REST API for restaurants |
| `src/main/java/com/example/fooddelivery/controller/CartController.java` | REST API for cart |
| `src/main/java/com/example/fooddelivery/controller/OrderController.java` | REST API for orders |
| `src/main/java/com/example/fooddelivery/controller/PaymentController.java` | REST API for payments |
| `src/main/java/com/example/fooddelivery/controller/DeliveryController.java` | REST API for deliveries |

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
# Run Spring Boot application (port 8083)
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17.0.1"
cd "M:\java projects\Github\Food-Delivery"
mvn spring-boot:run

# Check if port is in use
netstat -ano | findstr :8083

# Kill process on port
taskkill /F /PID <PID>

# Run React frontend
cd food-delivery-ui
npm install
npm run dev

# Build React for production
npm run build

# Verify backend tests (JDK 17)
mvn -q clean test

# Verify frontend
npm.cmd run lint
npm.cmd run build

# Start infrastructure
docker-compose up -d

# Stop all
docker-compose down
```

## Latest verification (2026-12-14)
- [x] Backend tests pass with JDK 17: `mvn -q clean test`.
- [x] Frontend lint and production build pass.
- [x] UI on port 3000 and API on port 8083 respond.
- [x] Restaurant, cart, and order read checks pass; cart is empty.
- [x] Existing order 2, its COD payment, and its delivery are all `CANCELLED`.
- [x] Flyway migrations V1-V3 applied; no new order or payment was created during final reconciliation.
- [ ] Full live test of every endpoint remains pending; use [UI_BACKEND_TEST_PLAN.md](./UI_BACKEND_TEST_PLAN.md).

---

## React Frontend Files (JavaScript + Vite)

### Configuration
| File | Purpose |
|------|---------|
| `food-delivery-ui/package.json` | Dependencies and scripts |
| `food-delivery-ui/vite.config.js` | Vite config with API proxy (port 8083) |
| `food-delivery-ui/tailwind.config.js` | Tailwind CSS theme |
| `food-delivery-ui/postcss.config.js` | PostCSS config |

### Components
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/components/Navbar.jsx` | Navigation with cart, search, location |
| `food-delivery-ui/src/components/CartSidebar.jsx` | Slide-out cart sidebar |
| `food-delivery-ui/src/components/Footer.jsx` | Footer with links and social |
| `food-delivery-ui/src/components/RestaurantCard.jsx` | Restaurant card (grid/list) |
| `food-delivery-ui/src/components/ui/Button.jsx` | Button component with variants |
| `food-delivery-ui/src/components/ui/Card.jsx` | Card component with variants |
| `food-delivery-ui/src/components/ui/Input.jsx` | Input/Textarea with validation |
| `food-delivery-ui/src/components/ui/Badge.jsx` | Badge component with variants |
| `food-delivery-ui/src/components/ui/Modal.jsx` | Modal with animations |
| `food-delivery-ui/src/components/ui/Skeleton.jsx` | Skeleton loaders |
| `food-delivery-ui/src/components/ui/Portal.jsx` | Portal for modals |

### Pages
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/pages/HomePage.jsx` | Home page with hero, categories, restaurants |
| `food-delivery-ui/src/pages/RestaurantListPage.jsx` | Restaurant listing with filters |
| `food-delivery-ui/src/pages/RestaurantDetailPage.jsx` | Restaurant menu with categories |
| `food-delivery-ui/src/pages/CartPage.jsx` | Cart management page |
| `food-delivery-ui/src/pages/CheckoutPage.jsx` | Checkout with address/payment |
| `food-delivery-ui/src/pages/OrdersPage.jsx` | Orders list with tabs |
| `food-delivery-ui/src/pages/OrderDetailPage.jsx` | Order detail with timeline |
| `food-delivery-ui/src/pages/TrackingPage.jsx` | Live order tracking |
| `food-delivery-ui/src/pages/NotFoundPage.jsx` | 404 page |

### Store (Zustand)
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/store/index.js` | Cart, User, UI stores |

### Services
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/services/api.js` | Axios API service with interceptors |

### Types
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/types/index.js` | JSDoc type definitions |

### Utils
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/utils/helpers.js` | Currency, date, status helpers |

### App Entry
| File | Purpose |
|------|---------|
| `food-delivery-ui/src/App.jsx` | Main app with routing |
| `food-delivery-ui/src/main.jsx` | Entry point |
| `food-delivery-ui/src/index.css` | Tailwind imports and global styles |

---

## React Frontend Key Features

### Animations (Framer Motion)
- Page transitions with AnimatePresence
- Staggered list animations
- Micro-interactions (hover, tap)
- Cart sidebar slide-in
- Loading skeletons

### State Management (Zustand)
- Cart synchronization with the backend API
- Cross-restaurant cart handling
- User addresses management
- UI state (loading, search, filters)

### API Integration
- Axios interceptors for auth headers
- Automatic error handling
- Response data extraction
- Type-safe API calls (JSDoc)

### Responsive Design
- Mobile-first Tailwind CSS
- Breakpoints: sm, md, lg, xl
- Touch-friendly interactions
- Grid/list view toggle

---

## Latest Verified Progress (2026-12-14)

- Configured endpoints: frontend `http://localhost:3000`; Spring Boot API `http://localhost:8083/api` (JDK 17).
- Backend tests passed with `mvn -q clean test`; frontend lint and build passed with `npm.cmd run lint` and `npm.cmd run build`.
- Live checks covered restaurant/search/menu data, cart add/update/remove/clear, order creation and lookup, tracking, and cancellation.
- User 2's cart is empty. The approved test order `ORD-302FE413` (ID 2), its COD payment, and delivery are consistently `CANCELLED`; no payment was captured and no new order was created.
- The next API test is `GET /cart/{cartId}` with an isolated disposable cart fixture. The current empty cart has no cart ID, so do not mutate it to create test data without an isolated user/fixture.
- Some external Unsplash image requests are blocked by the browser; this does not block the UI build.

See [UI_BACKEND_TEST_PLAN.md](./UI_BACKEND_TEST_PLAN.md) for the prioritized API test sequence and [CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md) for the work record.