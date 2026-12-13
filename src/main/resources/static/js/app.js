// Food Delivery App - Main JavaScript
// Handles common functionality across all pages

(function () {
  "use strict";

  // Global configuration
  const contextMeta = document.querySelector('meta[name="app-context-path"]');
  const CONTEXT_PATH = (contextMeta?.content || "").replace(/\/$/, "");
  const API_BASE = `${CONTEXT_PATH}`;
  const USER_ID = 1; // Demo user ID

  // Utility functions
  const utils = {
    // Format currency
    formatCurrency(amount) {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    },

    // Format date
    formatDate(date, options = {}) {
      const defaultOptions = {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      return new Date(date).toLocaleDateString("en-IN", {
        ...defaultOptions,
        ...options,
      });
    },

    // Format relative time
    formatRelativeTime(date) {
      const now = new Date();
      const then = new Date(date);
      const diffMs = now - then;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return this.formatDate(date, { hour: undefined, minute: undefined });
    },

    // Debounce function
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },

    // Generate unique ID
    generateId() {
      return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Get URL parameter
    getUrlParam(param) {
      const urlParams = new URLSearchParams(window.location.search);
      return urlParams.get(param);
    },

    escapeHtml(value) {
      const node = document.createElement("span");
      node.textContent = value ?? "";
      return node.innerHTML;
    },
  };

  // API Client
  const api = {
    async request(endpoint, options = {}) {
      const url = `${API_BASE}${endpoint}`;
      const config = {
        ...options,
        headers: {
          "Content-Type": "application/json",
          "X-User-Id": USER_ID,
          ...options.headers,
        },
      };

      if (config.body && typeof config.body === "object") {
        config.body = JSON.stringify(config.body);
      }

      try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || `HTTP error! status: ${response.status}`,
          );
        }

        return data;
      } catch (error) {
        console.error("API Error:", error);
        throw error;
      }
    },

    // Cart API
    cart: {
      get() {
        return api.request("/cart");
      },
      getById(cartId) {
        return api.request(`/cart/${cartId}`);
      },
      addItem(item) {
        return api.request("/cart/items", { method: "POST", body: item });
      },
      updateItem(menuItemId, quantity) {
        return api.request(`/cart/items/${menuItemId}`, {
          method: "PUT",
          body: { quantity },
        });
      },
      removeItem(menuItemId) {
        return api.request(`/cart/items/${menuItemId}`, { method: "DELETE" });
      },
      clear() {
        return api.request("/cart", { method: "DELETE" });
      },
    },

    // Restaurants API
    restaurants: {
      getAll() {
        return api.request("/restaurants");
      },
      getById(id) {
        return api.request(`/restaurants/${id}`);
      },
      getByCity(city) {
        return api.request(`/restaurants/city/${city}`);
      },
      search(query) {
        return api.request(
          `/restaurants/search?q=${encodeURIComponent(query)}`,
        );
      },
      getByCuisine(cuisine) {
        return api.request(`/restaurants/cuisine/${cuisine}`);
      },
      getMenu(restaurantId) {
        return api.request(`/restaurants/${restaurantId}/menu`);
      },
      getCategories(restaurantId) {
        return api.request(`/restaurants/${restaurantId}/categories`);
      },
      getMenuByCategory(restaurantId, category) {
        return api.request(
          `/restaurants/${restaurantId}/menu/category/${category}`,
        );
      },
    },

    // Menu Items API
    menuItems: {
      getById(id) {
        return api.request(`/restaurants/menu-items/${id}`);
      },
    },

    // Orders API
    orders: {
      create(orderData) {
        return api.request("/orders", { method: "POST", body: orderData });
      },
      getUserOrders() {
        return api.request("/orders");
      },
      getById(id) {
        return api.request(`/orders/${id}`);
      },
      getByNumber(orderNumber) {
        return api.request(`/orders/number/${orderNumber}`);
      },
      updateStatus(id, status) {
        return api.request(`/orders/${id}/status?status=${status}`, {
          method: "PUT",
        });
      },
      cancel(id, reason) {
        return api.request(`/orders/${id}/cancel?reason=${encodeURIComponent(reason)}`, {
          method: "POST",
        });
      },
    },

    // Payments API
    payments: {
      process(paymentId, success, transactionId, gatewayResponse) {
        const params = new URLSearchParams({
          success,
          ...(transactionId && { transactionId }),
          ...(gatewayResponse && { gatewayResponse }),
        });
        return api.request(`/payments/${paymentId}/process?${params}`, {
          method: "POST",
        });
      },
      refund(paymentId) {
        return api.request(`/payments/${paymentId}/refund`, { method: "POST" });
      },
      partialRefund(paymentId, amount) {
        return api.request(
          `/payments/${paymentId}/partial-refund?amount=${amount}`,
          { method: "POST" },
        );
      },
    },

    // Deliveries API
    deliveries: {
      getPartnerDeliveries(partnerId) {
        return api.request(`/deliveries/partner/${partnerId}`);
      },
      getPartnerActiveDeliveries(partnerId) {
        return api.request(`/deliveries/partner/${partnerId}/active`);
      },
      assignPartner(deliveryId, partnerId) {
        return api.request(`/deliveries/${deliveryId}/assign/${partnerId}`, {
          method: "POST",
        });
      },
      updateStatus(deliveryId, status) {
        return api.request(
          `/deliveries/${deliveryId}/status?status=${status}`,
          { method: "PUT" },
        );
      },
    },
  };

  // Toast Notification System
  const notifications = {
    container: null,

    init() {
      if (!this.container) {
        this.container = document.createElement("div");
        this.container.id = "toastContainer";
        this.container.className =
          "toast-container position-fixed bottom-0 end-0 p-3";
        this.container.style.zIndex = "9999";
        document.body.appendChild(this.container);
      }
    },

    show(title, message, type = "info", delay = 5000) {
      this.init();

      const toast = document.createElement("div");
      toast.className = `toast align-items-center text-white bg-${type} border-0`;
      toast.setAttribute("role", "alert");
      toast.setAttribute("aria-live", "assertive");
      toast.setAttribute("aria-atomic", "true");
      toast.innerHTML = `
                <div class="d-flex">
                    <div class="toast-body">
                        <strong>${this.escapeHtml(title)}</strong><br>${this.escapeHtml(message)}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            `;

      this.container.appendChild(toast);

      const bsToast = new bootstrap.Toast(toast, { delay });
      bsToast.show();

      toast.addEventListener("hidden.bs.toast", () => toast.remove());

      return bsToast;
    },

    success(title, message) {
      return this.show(title, message, "success");
    },

    error(title, message) {
      return this.show(title, message, "danger", 8000);
    },

    warning(title, message) {
      return this.show(title, message, "warning");
    },

    info(title, message) {
      return this.show(title, message, "info");
    },

    escapeHtml(text) {
      const div = document.createElement("div");
      div.textContent = text;
      return div.innerHTML;
    },
  };

  // Cart Manager
  const cartManager = {
    cache: null,
    listeners: [],

    async load() {
      try {
        const response = await api.cart.get();
        if (response.success) {
          this.cache = response.data;
          this.notifyListeners();
          this.updateCartBadges();
        }
        return response;
      } catch (error) {
        console.error("Failed to load cart:", error);
        return { success: false, data: null };
      }
    },

    async addItem(menuItemId, quantity = 1, specialInstructions = "") {
      try {
        const response = await api.cart.addItem({
          menuItemId,
          quantity,
          specialInstructions,
        });
        if (response.success) {
          this.cache = response.data;
          this.notifyListeners();
          this.updateCartBadges();
          notifications.success(
            "Added to Cart",
            `${response.data.items.find((i) => i.menuItemId === menuItemId)?.name || "Item"} added to your cart!`,
          );
        }
        return response;
      } catch (error) {
        notifications.error("Error", "Failed to add item to cart");
        throw error;
      }
    },

    async updateQuantity(menuItemId, quantity) {
      try {
        const response = await api.cart.updateItem(menuItemId, quantity);
        if (response.success) {
          this.cache = response.data;
          this.notifyListeners();
          this.updateCartBadges();
        }
        return response;
      } catch (error) {
        notifications.error("Error", "Failed to update cart");
        throw error;
      }
    },

    async removeItem(menuItemId) {
      try {
        const response = await api.cart.removeItem(menuItemId);
        if (response.success) {
          this.cache = response.data;
          this.notifyListeners();
          this.updateCartBadges();
          notifications.success("Removed", "Item removed from cart");
        }
        return response;
      } catch (error) {
        notifications.error("Error", "Failed to remove item");
        throw error;
      }
    },

    async clear() {
      try {
        const response = await api.cart.clear();
        if (response.success) {
          this.cache = {
            ...this.cache,
            items: [],
            totalItems: 0,
            subtotal: 0,
            totalAmount: 0,
          };
          this.notifyListeners();
          this.updateCartBadges();
          notifications.success("Cleared", "Cart has been cleared");
        }
        return response;
      } catch (error) {
        notifications.error("Error", "Failed to clear cart");
        throw error;
      }
    },

    getCart() {
      return this.cache;
    },

    getItemCount() {
      return this.cache?.totalItems || 0;
    },

    subscribe(listener) {
      this.listeners.push(listener);
      return () => {
        this.listeners = this.listeners.filter((l) => l !== listener);
      };
    },

    notifyListeners() {
      this.listeners.forEach((listener) => listener(this.cache));
    },

    updateCartBadges() {
      const count = this.getItemCount();
      document.querySelectorAll(".cart-count").forEach((badge) => {
        badge.textContent = count;
        badge.classList.toggle("d-none", count === 0);
      });
    },
  };

  // Page-specific initializers
  const pageInitializers = {
    home: () => {
      // Load restaurants on home page
      const container = document.getElementById("restaurantsContainer");
      if (container) {
        loadRestaurants();
      }
    },

    restaurantDetail: () => {
      // Initialize category tabs
      const tabs = document.querySelectorAll(".category-tabs .nav-link");
      tabs.forEach((tab) => {
        tab.addEventListener("shown.bs.tab", (e) => {
          const target = e.target.getAttribute("data-bs-target");
          if (target) {
            const pane = document.querySelector(target);
            if (pane) {
              pane.querySelectorAll(".menu-item-card").forEach((card, i) => {
                card.style.animationDelay = `${i * 50}ms`;
                card.classList.add("fade-in-up");
              });
            }
          }
        });
      });
    },

    cart: () => {
      cartManager.load();
      cartManager.subscribe(() => {
        // Cart updated, page will handle re-render
      });
    },

    checkout: () => {
      cartManager.load();
    },

    orders: () => {
      // Orders page loads via Thymeleaf
    },

    orderDetail: () => {
      // Order detail loads via Thymeleaf
    },

    tracking: () => {
      // Tracking page loads via Thymeleaf
    },
  };

  // Load restaurants for home page
  async function loadRestaurants() {
    const container = document.getElementById("restaurantsContainer");
    if (!container) return;

    try {
      container.innerHTML =
        '<div class="col-12 text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>';

      const response = await api.restaurants.getAll();
      if (response.success && response.data) {
        container.innerHTML = response.data
          .map((restaurant) => {
            const name = utils.escapeHtml(restaurant.name);
            const cuisine = utils.escapeHtml(restaurant.cuisineType);
            const image = utils.escapeHtml(restaurant.imageUrl || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop");
            return `
                    <div class="col-lg-3 col-md-4 col-sm-6" data-restaurant-id="${utils.escapeHtml(restaurant.id)}">
                        <div class="card restaurant-card h-100 border-0 shadow-sm overflow-hidden">
                            <img src="${image}" 
                                 alt="${name}" 
                                 class="card-img-top restaurant-image"
                                 onerror="this.src='https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop'">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <h6 class="card-title mb-0">${name}</h6>
                                    <span class="badge ${restaurant.isOpenNow ? "bg-success" : "bg-danger"}">
                                        ${restaurant.isOpenNow ? "Open" : "Closed"}
                                    </span>
                                </div>
                                <p class="card-text text-muted small mb-2">${cuisine}</p>
                                <div class="d-flex align-items-center text-warning mb-2">
                                    <i class="fas fa-star me-1"></i>
                                    <span class="fw-bold">${restaurant.averageRating}</span>
                                    <span class="text-muted ms-1">(${restaurant.totalReviews} reviews)</span>
                                </div>
                                <div class="d-flex justify-content-between align-items-center">
                                    <small class="text-muted">₹${restaurant.deliveryFee} delivery</small>
                                    <small class="text-muted">₹${restaurant.minimumOrderAmount} minimum</small>
                                </div>
                            </div>
                            <div class="card-footer bg-transparent border-0">
                                <a href="${CONTEXT_PATH}/web/restaurants/${encodeURIComponent(restaurant.id)}" class="btn btn-primary w-100">
                                    View Menu
                                </a>
                            </div>
                        </div>
                    </div>
                `;
          })
          .join("");
      }
    } catch (error) {
      console.error("Failed to load restaurants:", error);
      container.innerHTML =
        '<div class="col-12 text-center py-5"><p class="text-muted">Failed to load restaurants. Please try again.</p></div>';
    }
  }

  // Address detection
  window.getLocation = function () {
    if (!navigator.geolocation) {
      notifications.error(
        "Error",
        "Geolocation is not supported by your browser",
      );
      return;
    }

    notifications.info("Locating...", "Detecting your location");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        document.getElementById("addressInput").value =
          `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
        notifications.success(
          "Location Found",
          "Your location has been detected",
        );
        bootstrap.Modal.getInstance(
          document.getElementById("locationModal"),
        )?.hide();
      },
      (error) => {
        notifications.error("Error", "Unable to retrieve your location");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  // Add to cart from restaurant page
  window.addToCart = function (button) {
    const menuItemId = parseInt(button.dataset.menuItemId);
    const itemName = button.dataset.itemName;
    const itemPrice = button.dataset.itemPrice;

    button.disabled = true;
    button.innerHTML =
      '<span class="spinner-border spinner-border-sm me-1"></span>Adding...';

    cartManager
      .addItem(menuItemId, 1)
      .then(() => {
        button.innerHTML = '<i class="fas fa-check me-1"></i>Added!';
        button.classList.remove("btn-primary");
        button.classList.add("btn-success");
        setTimeout(() => {
          button.innerHTML = '<i class="fas fa-plus me-1"></i>Add';
          button.classList.remove("btn-success");
          button.classList.add("btn-primary");
          button.disabled = false;
        }, 1500);
      })
      .catch(() => {
        button.innerHTML = '<i class="fas fa-plus me-1"></i>Add';
        button.disabled = false;
      });
  };

  // Update cart quantity
  window.updateQuantity = function (button, delta) {
    const menuItemId = parseInt(button.dataset.menuItemId);
    const input = document.querySelector(
      `.quantity-input[data-menu-item-id="${menuItemId}"]`,
    );
    if (!input) return;

    let quantity = parseInt(input.value) + delta;
    if (quantity < 1) {
      if (confirm("Remove this item from cart?")) {
        removeItem(button);
      }
      return;
    }

    cartManager.updateQuantity(menuItemId, quantity);
  };

  // Remove item from cart
  window.removeItem = function (button) {
    const menuItemId = parseInt(button.dataset.menuItemId);
    if (confirm("Remove this item from your cart?")) {
      cartManager.removeItem(menuItemId);
    }
  };

  // Clear cart
  window.clearCart = function () {
    if (confirm("Are you sure you want to clear your cart?")) {
      cartManager.clear();
    }
  };

  // Place order
  window.placeOrder = async function (form) {
    const formData = new FormData(form);
    const paymentMethod = formData.get("paymentMethod");

    const orderData = {
      deliveryAddress: {
        addressLine1: formData.get("addressLine1"),
        addressLine2: formData.get("addressLine2"),
        city: formData.get("city"),
        state: formData.get("state"),
        postalCode: formData.get("postalCode"),
        country: "India",
        contactName: formData.get("contactName"),
        contactPhone: formData.get("contactPhone"),
      },
      specialInstructions: formData.get("specialInstructions"),
      paymentMethod: paymentMethod,
    };

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML =
      '<span class="spinner-border spinner-border-sm me-2"></span>Placing Order...';

    try {
      const response = await api.orders.create(orderData);
      if (response.success) {
        notifications.success(
          "Success!",
          "Your order has been placed successfully!",
        );
        cartManager.clear();
        setTimeout(() => {
          window.location.href = `${CONTEXT_PATH}/web/orders/${response.data.id}`;
        }, 1500);
      } else {
        notifications.error(
          "Error",
          response.message || "Failed to place order",
        );
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    } catch (error) {
      notifications.error("Error", "Failed to place order. Please try again.");
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  };

  // Cancel order
  window.cancelOrder = async function (orderId) {
    const reason = prompt("Please provide a reason for cancellation:");
    if (!reason) return;

    try {
      const response = await api.orders.cancel(orderId, reason);
      if (response.success) {
        notifications.success("Cancelled", "Your order has been cancelled");
        setTimeout(() => location.reload(), 1500);
      } else {
        notifications.error(
          "Error",
          response.message || "Failed to cancel order",
        );
      }
    } catch (error) {
      notifications.error("Error", "Failed to cancel order");
    }
  };

  // Initialize on DOM ready
  document.addEventListener("DOMContentLoaded", () => {
    // Initialize notifications
    notifications.init();

    // Load cart count
    cartManager.load();

    // Detect current page and initialize
    const path = window.location.pathname;
    const webBase = `${CONTEXT_PATH}/web`;
    if (path === `${webBase}/` || path === `${webBase}/index.html`) {
      pageInitializers.home();
    } else if (path.startsWith(`${webBase}/restaurants/`) && !path.includes("/menu")) {
      pageInitializers.restaurantDetail();
    } else if (path === `${webBase}/cart`) {
      pageInitializers.cart();
    } else if (path === `${webBase}/checkout`) {
      pageInitializers.checkout();
    } else if (path === `${webBase}/orders`) {
      pageInitializers.orders();
    } else if (path.startsWith(`${webBase}/orders/`) && !path.includes("/tracking")) {
      pageInitializers.orderDetail();
    } else if (path.startsWith(`${webBase}/tracking/`)) {
      pageInitializers.tracking();
    }

    // Add fade-in animation to cards
    document
      .querySelectorAll(".card:not(.restaurant-card):not(.menu-item-card)")
      .forEach((card, i) => {
        card.style.animationDelay = `${i * 100}ms`;
        card.classList.add("fade-in-up");
      });

    // Auto-hide alerts after 5 seconds
    document
      .querySelectorAll(".alert:not(.alert-permanent)")
      .forEach((alert) => {
        setTimeout(() => {
          const bsAlert = new bootstrap.Alert(alert);
          bsAlert.close();
        }, 5000);
      });
  });

  // Export for global access
  window.FoodDeliveryApp = {
    utils,
    api,
    notifications,
    cartManager,
    formatCurrency: utils.formatCurrency,
    formatDate: utils.formatDate,
    formatRelativeTime: utils.formatRelativeTime,
  };
})();
