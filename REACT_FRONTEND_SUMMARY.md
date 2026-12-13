# React Frontend - Food Delivery App

## Overview
A beautiful, modern React frontend for the Food Delivery Spring Boot application with animations, responsive design, and excellent UX.

## 🚀 Tech Stack
- **React 18** with **JavaScript** (no TypeScript)
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router v6** for routing
- **Zustand** for state management
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **date-fns** for date formatting

## 📁 Project Structure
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
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🎨 Features

### Pages
- **Home** - Hero section, cuisine categories, popular restaurants, features
- **Restaurant List** - Search, filter by cuisine, sort, grid/list view
- **Restaurant Detail** - Menu with categories, add to cart, item details
- **Cart** - Quantity management, price breakdown, promo code
- **Checkout** - Address selection, payment methods, order summary
- **Orders** - Tabbed view (All/Active/Past), status timeline
- **Order Detail** - Full order info, progress tracker, delivery/payment details
- **Tracking** - Live order tracking, delivery partner info, map placeholder
- **NotFound** - Friendly 404 page

### UI Components
- Button (variants: primary, secondary, outline, ghost, danger)
- Input/Textarea with validation
- Card (variants: default, hover, gradient-border)
- Badge (variants: default, success, warning, danger, info, primary)
- Modal with animations
- Skeleton loaders
- Portal for modals

### Animations
- Page transitions with Framer Motion
- Micro-interactions (hover, tap, loading states)
- Staggered list animations
- Progress indicators
- Cart sidebar slide-in

### State Management
- **Cart Store** - Persisted to localStorage
- **User Store** - Addresses, user info
- **UI Store** - Loading, search, filters

## 🛠️ Development

### Prerequisites
- Node.js 18+
- Backend running on `http://localhost:8083`

### Install Dependencies
```bash
cd food-delivery-ui
npm install
```

### Start Development Server
```bash
npm run dev
```
Runs on `http://localhost:3000` with proxy to backend at `http://localhost:8083`

### Build for Production
```bash
npm run build
```
Outputs to `dist/` folder

### Preview Production Build
```bash
npm run preview
```

## 🔧 Configuration

### API Proxy (vite.config.js)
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

### Tailwind Theme (tailwind.config.js)
Custom colors, fonts, animations, and design tokens.

### CORS (Spring Boot SecurityConfig)
Configured for `http://localhost:3000` and `http://localhost:5173`

## 📱 Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly interactions
- Optimized for all screen sizes

## ♿ Accessibility
- Semantic HTML
- ARIA labels and roles
- Keyboard navigation
- Focus indicators
- Color contrast compliance
- Screen reader support

## 🎯 Key Features
1. **Beautiful Animations** - Page transitions, micro-interactions, loading states
2. **Real-time Feel** - Live tracking simulation, auto-refresh
3. **Smart Cart** - Persists across sessions, cross-restaurant handling
4. **Progressive Enhancement** - Works without JS for core features
4. **Error Boundaries** - Graceful error handling
5. **Optimistic Updates** - Instant UI feedback
6. **Toast Notifications** - Success, error, info messages

## 🔗 API Integration
The frontend communicates with the Spring Boot backend via REST API:

- `GET /api/restaurants` - List restaurants
- `GET /api/restaurants/{id}` - Restaurant details
- `GET /api/restaurants/{id}/menu` - Menu items
- `GET /api/cart` - Get cart
- `POST /api/cart/items` - Add to cart
- `PUT /api/cart/items/{id}` - Update quantity
- `DELETE /api/cart/items/{id}` - Remove item
- `POST /api/orders` - Create order
- `GET /api/orders` - User orders
- `GET /api/orders/{id}` - Order details
- `GET /api/orders/number/{orderNumber}` - Track order

## 📦 Deployment

### Netlify/Vercel
1. Connect repository
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add environment variables if needed

### Docker
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🤝 Contributing
1. Fork the repository
2. Create feature branch
3. Make changes
4. Run linting: `npm run lint`
5. Submit PR

## 📄 License
MIT License - Feel free to use for learning and development.