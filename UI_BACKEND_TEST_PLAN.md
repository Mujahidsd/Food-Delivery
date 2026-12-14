# UI-to-Backend Test Plan

**Status recorded:** 2026-12-14  
**Frontend:** `http://localhost:3000` (Vite)  
**Backend:** `http://localhost:8083/api` (Spring Boot, JDK 17)  
**Frontend API identity:** `X-User-Id: 2`

This checklist distinguishes routes that had a live smoke check from complete UI-to-backend acceptance tests. A checked API route does not mean every edge case or UI interaction has been automated.

## Status legend

- **Done** — a live API check passed in the prior integration work.
- **API only** — endpoint was smoke-tested, but the React UI does not currently call it.
- **Not tested** — still needs a live request and response/data validation.
- **UI follow-up** — still needs an end-to-end browser check.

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
| `POST /orders/{id}/cancel?reason={reason}` | Done | Cancellation endpoint was exercised and the cancelled state displayed. Still verify the browser confirmation/cancel interaction on disposable test data. |

### Payments

These routes have no frontend API methods. The order detail screen displays a **Refund** button, but it has no handler and does not call the refund endpoint; wire it to a safe flow or disable/remove it before treating refunds as supported. Backend smoke tests and response-state assertions remain.

| Method and route | Status | Remaining work |
|---|---|---|
| `POST /payments/{paymentId}/process?success={boolean}` | Not tested | Test success and failure outcomes, transaction ID/gateway response handling, and reflected order/payment state. |
| `POST /payments/{paymentId}/refund` | Not tested | Test eligibility, full refund state, duplicate refund, and reflected UI state; the current Refund button is not connected. |
| `POST /payments/{paymentId}/partial-refund?amount={amount}` | Not tested | Test valid amount, zero/negative amount, amount above captured total, and repeated partial refunds. |

Use test-only payment data/provider configuration. Do not run refund or payment actions against a real payment account.

### Deliveries

These routes have no frontend API methods. Customer tracking displays delivery data from the order response, but does not call these delivery endpoints; a delivery-partner management UI is not present. Backend smoke tests and reflected order/tracking state remain.

| Method and route | Status | Remaining work |
|---|---|---|
| `GET /deliveries/partner/{partnerId}` | Not tested | Verify partner history and empty state. |
| `GET /deliveries/partner/{partnerId}/active` | Not tested | Verify active-only filtering and completion/removal behavior. |
| `POST /deliveries/{deliveryId}/assign/{partnerId}` | Not tested | Test valid assignment, missing IDs, reassignment, and order/tracking display. |
| `PUT /deliveries/{deliveryId}/status?status={status}` | Not tested | Test each valid transition and invalid transition; verify order timeline and tracking update. |

### Operational endpoints

With the `/api` servlet context path, the application configuration exposes `/api/actuator/health`, `/api/actuator/info`, `/api/actuator/metrics`, and `/api/actuator/prometheus`. These are operational, not React UI endpoints; verify them separately if they are part of the deployment acceptance criteria. The health endpoint was not included in the documented live integration checks.

## Browser end-to-end checks still needed

- [ ] Complete checkout in the browser with a disposable cart/order fixture; verify request payload, success modal, cart clearing, and that navigation does not pre-empt success.
- [ ] Verify the order list, detail, and tracking pages refresh consistently after a status change or cancellation.
- [ ] Exercise the cancel confirmation and error path in the UI; do not reuse the already-cancelled order for another mutation.
- [ ] Confirm every displayed amount uses backend totals consistently (subtotal, delivery, 5% tax, discounts, grand total) for empty, boundary, and multi-item carts.
- [ ] Check loading, empty, not-found, and server-error states on every route/page with the backend both available and unavailable.
- [ ] Check mobile/tablet/desktop layouts, keyboard/focus behavior, and image fallback behavior. Some Unsplash images were blocked by the browser.
- [ ] Confirm category filtering behavior is intentional: current category API route is not called by the React page.
- [ ] Confirm menu item details behavior is intentional: the API route is not called by the React page.

## Known state mismatch to resolve

The retained test order `ORD-302FE413` (ID 2) is cancelled, but its backend delivery record still reports `ASSIGNED` and its COD payment record still reports `PROCESSING`. No payment was captured and the order was not delivered. Define and implement consistent cancellation effects for order, delivery, and payment before considering that lifecycle fully verified.

The user's cart for `X-User-Id: 2` was cleared and its empty state verified. Avoid creating another persisted order solely for testing without explicit approval; prefer disposable test fixtures or a dedicated test profile.

## Automation gap

The frontend package currently provides lint and build scripts but no configured browser/component test runner. The backend has focused unit tests for cart serialization/totals, order builder defaults, and delivery coordinate fallback; controller-level integration coverage for the endpoint inventory above remains to be added.

Last recorded passing commands:

```powershell
npm.cmd run lint
npm.cmd run build
mvn -q test
```

## Related progress record

See [CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md) for implementation details and fixes completed to date.
