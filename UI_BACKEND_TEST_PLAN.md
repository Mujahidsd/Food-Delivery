# UI-to-Backend Test Plan

**Status recorded:** 2026-12-14 (20:14 IST)  
**Frontend:** `http://localhost:3000` (Vite)  
**Backend:** `http://localhost:8083/api` (Spring Boot, JDK 17)  
**Frontend API identity:** `X-User-Id: 2`

This checklist distinguishes routes that had a live smoke check from complete UI-to-backend acceptance tests. A checked API route does not mean every edge case or UI interaction has been automated.

## Status legend

- **Done** — a live API check passed in the prior integration work.
- **API only** — endpoint was smoke-tested, but the React UI does not currently call it.
- **Unit-tested** — backend service behavior is covered by automated tests; live API behavior remains unverified.
- **Not tested** — still needs a live request and response/data validation.
- **UI follow-up** — still needs an end-to-end browser check.

## Latest verification

Verified on 2026-12-14:

- `mvn -q clean test` passed with JDK 17, including the controller route-contract and payment, delivery, and order-cancellation service tests.
- `npm.cmd run lint` and `npm.cmd run build` passed for the frontend.
- Live, read-only requests to the UI root, restaurants, user cart (`X-User-Id: 2`), user orders, and order 2 returned HTTP 200. The cart response was empty.
- The order-cancellation confirmation and success UI passed in the browser with mocked order data; the separate live API reconciliation only updated the existing cancelled test order.
- Flyway migrations V1-V3 updated stale PostgreSQL status constraints. The live cancellation endpoint then repaired existing order 2; a fresh GET confirmed its order, payment, and delivery statuses are all `CANCELLED`.
- The actuator health URL returned 403 without authentication.

The checks above are focused verification, not full acceptance of every route below.

## Next API test (priority)

**Endpoint:** `GET /cart/{cartId}` — currently the clearest untested read route. The endpoint wrapper exists, but the React UI does not call it. The live user's cart is empty and returns `cartId: null`, so there is no safe cart ID to test yet.

1. Prepare an isolated disposable test user/cart; do not populate user 2's cart merely to obtain an ID.
2. Add a test menu item through the cart API and capture the resulting non-null `cartId`.
3. Call `GET /cart/{cartId}` and verify the cart ID, user, item quantity, and calculated totals match the user-scoped `GET /cart` response.
4. If a separate disposable user is available, check that it cannot read the first user's cart by ID.
5. Clear the disposable cart and verify it is empty. Do not create an order or use payment operations for this test.

After that read test, continue with order-status transitions and delivery routes using isolated fixtures, then payment process/refund routes using test-only payment data. Keep the existing order 2 as a cancelled record; do not reuse it for another mutation.

## Backend endpoint coverage

### Restaurants and menus

| Method and route | Status | UI connection / remaining work |
|---|---|---|
| `GET /restaurants` | Done | Used by restaurant discovery. Verify loading, empty, and error states. |
| `GET /restaurants/{id}` | Done | Used by restaurant detail. Verify invalid ID handling. |
| `GET /restaurants/city/{city}` | Done | Used by the home/list flow. Verify no-result city and URL-encoded city names. |
| `GET /restaurants/search?q={query}` | Done | Search results were checked. Test blank, no-match, special-character, and rapid consecutive queries. |
| `GET /restaurants/cuisine/{cuisine}` | Done | Cuisine filtering was checked. Test an unsupported cuisine and clearing the filter. |
| `GET /restaurants/{id}/menu` | Done | Used by restaurant detail. Test an empty menu and unavailable items. |
| `GET /restaurants/{id}/categories` | Done | Used by restaurant detail. Check empty categories and category/item consistency. |
| `GET /restaurants/{id}/menu/category/{category}` | API only | Route was checked directly; React currently does not call `api.getMenuByCategory`. Decide whether category tabs should use this endpoint or intentionally filter the loaded menu locally. |
| `GET /restaurants/menu-items/{id}` | API only | Route was checked directly; React currently does not call `api.getMenuItem`. Decide whether a menu-item detail UI is required. |

### Cart

| Method and route | Status | UI connection / remaining work |
|---|---|---|
| `GET /cart` | Done | Used by app/cart hydration. Cart was verified empty after cleanup. |
| `GET /cart/{cartId}` | Not tested | API client wrapper exists, but no UI call was found. Validate cart ID ownership/access behavior as well as response data. |
| `POST /cart/items` | Done | Add flow was exercised. Test unavailable items, invalid quantities, and switching restaurants. |
| `PUT /cart/items/{menuItemId}` | Done | Quantity updates were exercised. Test zero, negative, and maximum quantities. |
| `DELETE /cart/items/{menuItemId}` | Done | Removal flow was exercised. Test removing a missing item and removing the final item. |
| `DELETE /cart` | Done | Clear flow was exercised; the final cart is empty. Test empty-cart clear and cross-session refresh. |

### Orders

| Method and route | Status | UI connection / remaining work |
|---|---|---|
| `POST /orders` | Done | One approved COD test order was created and later cancelled. Re-test the full checkout success UI only with a disposable fixture or with approval for another persisted order. |
| `GET /orders` | Done | Orders screen displayed backend data. Test no orders, multiple pages/large lists if supported, and request failure. |
| `GET /orders/{id}` | Done | Detail displayed; repeated reads passed after removing the problematic cache. Test unknown IDs and ownership/access behavior. |
| `GET /orders/number/{orderNumber}` | Done | Tracking lookup was checked. Test unknown order numbers and refresh behavior. |
| `PUT /orders/{id}/status?status={status}` | Not tested | No frontend API method/UI workflow currently calls this route. Test allowed and rejected transitions and verify order list/detail/tracking refresh. |
| `POST /orders/{id}/cancel?reason={reason}` | Done | Service tests pass; the browser confirmation/success UI passed with mocked data. The live endpoint repaired existing order 2, and a follow-up read confirmed order, COD payment, and delivery are all `CANCELLED`. No new order or payment was created. |

### Payments

These routes have no frontend API methods. Refund and payment state transitions have backend unit coverage, but still need live API response/state checks with test-only payment data. The order detail page does not expose a refund action.

| Method and route | Status | Remaining work |
|---|---|---|
| `POST /payments/{paymentId}/process?success={boolean}` | Unit-tested | Automated service coverage exists; live API success/failure, gateway response, and reflected order/payment state remain. |
| `POST /payments/{paymentId}/refund` | Unit-tested | Automated service coverage exists; live eligibility, duplicate-refund, and response-state checks remain. |
| `POST /payments/{paymentId}/partial-refund?amount={amount}` | Unit-tested | Automated service coverage includes accumulating partial refunds; live boundary validation and response-state checks remain. |

Use test-only payment data/provider configuration. Do not run refund or payment actions against a real payment account.

### Deliveries

These routes have no frontend API methods. Customer tracking displays delivery data from the order response, but does not call these delivery endpoints; a delivery-partner management UI is not present. Service behavior has automated tests; live API responses and reflected order/tracking state remain to be checked.

| Method and route | Status | Remaining work |
|---|---|---|
| `GET /deliveries/partner/{partnerId}` | Unit-tested | Partner history and empty-result behavior have service-level coverage; live API response remains. |
| `GET /deliveries/partner/{partnerId}/active` | Unit-tested | Active partner delivery behavior has service-level coverage; live API response remains. |
| `POST /deliveries/{deliveryId}/assign/{partnerId}` | Unit-tested | Assignment behavior has service-level coverage; live API assignment and order/tracking display remain. |
| `PUT /deliveries/{deliveryId}/status?status={status}` | Unit-tested | Delivery transitions have service-level coverage; live valid/invalid transitions and order/tracking updates remain. |

### Operational endpoints

With the `/api` servlet context path, the application configuration exposes `/api/actuator/health`, `/api/actuator/info`, `/api/actuator/metrics`, and `/api/actuator/prometheus`. These are operational, not React UI endpoints; verify them separately if they are part of the deployment acceptance criteria. An unauthenticated health request returned 403 under the current security configuration; this is an access-control result, not proof of an unhealthy service.

## Browser end-to-end checks

- [x] Mocked checkout success UI verified: request included an address and payment method, success modal displayed, and no live order was created. A live disposable-order acceptance test remains intentionally unrun.
- [x] Refreshed the live order-detail page after cancellation; it displayed `CANCELLED` for the order, delivery, and payment. Order-list and tracking refresh behavior remain unverified.
- [x] Cancellation confirmation and success state verified in the browser using mocked order data; no real order was changed.
- [x] Verified the updated live API state after applying the database migrations; no additional order was created.
- [ ] Verify the cancellation error path in the UI; do not reuse the already-cancelled order for another mutation.
- [ ] Confirm every displayed amount uses backend totals consistently (subtotal, delivery, 5% tax, discounts, grand total) for empty, boundary, and multi-item carts.
- [ ] Check loading, empty, not-found, and server-error states on every route/page with the backend both available and unavailable.
- [ ] Check mobile/tablet/desktop layouts, keyboard/focus behavior, and image fallback behavior. Some Unsplash images were blocked by the browser.
- [ ] Confirm category filtering behavior is intentional: current category API route is not called by the React page.
- [ ] Confirm menu item details behavior is intentional: the API route is not called by the React page.

## Resolved order-state consistency

The retained test order `ORD-302FE413` (ID 2) is cancelled, and its payment and delivery records now also report `CANCELLED`. The live reconciliation succeeded after migrations V1-V3 were applied. No payment was captured, the order was not delivered, and no new order was created.

The user's cart for `X-User-Id: 2` was cleared and its empty state verified. Avoid creating another persisted order solely for testing without explicit approval; prefer disposable test fixtures or a dedicated test profile.

## Automation gap

The frontend package provides lint and build scripts but no configured browser/component test runner; the browser flows above were manually exercised with mocked API responses. The backend has focused service tests and a controller route-contract test covering controller mappings, but live HTTP integration coverage and response/state assertions for the full endpoint inventory remain.

Last recorded passing commands:

```powershell
npm.cmd run lint
npm.cmd run build
mvn -q clean test
```

## Related progress record

See [CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md) for implementation details and fixes completed to date.
