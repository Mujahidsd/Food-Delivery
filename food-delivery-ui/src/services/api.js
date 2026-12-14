import axios from 'axios';

const API_BASE_URL = '/api';

class ApiService {
  constructor() {
    this.userId = '2';
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    this.client.interceptors.request.use((config) => {
      config.headers['X-User-Id'] = this.userId;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        const message = error.response?.data?.message || error.message || 'An error occurred';
        return Promise.reject(new Error(message));
      }
    );
  }

  setUserId(userId) {
    this.userId = String(userId);
  }

  extractData(response) {
    const payload = response?.data;
    if (payload?.success === false) {
      throw new Error(payload.message || 'The request failed');
    }
    return payload && Object.prototype.hasOwnProperty.call(payload, 'data')
      ? payload.data
      : payload;
  }

  async getRestaurants(city) {
    const url = city ? `/restaurants/city/${encodeURIComponent(city)}` : '/restaurants';
    const response = await this.client.get(url);
    return this.extractData(response);
  }

  async getRestaurant(id) {
    const response = await this.client.get(`/restaurants/${id}`);
    return this.extractData(response);
  }

  async searchRestaurants(query) {
    const response = await this.client.get(`/restaurants/search?q=${encodeURIComponent(query)}`);
    return this.extractData(response);
  }

  async getRestaurantsByCuisine(cuisine) {
    const response = await this.client.get(`/restaurants/cuisine/${encodeURIComponent(cuisine)}`);
    return this.extractData(response);
  }

  async getMenu(restaurantId) {
    const response = await this.client.get(`/restaurants/${restaurantId}/menu`);
    return this.extractData(response);
  }

  async getMenuByCategory(restaurantId, category) {
    const response = await this.client.get(`/restaurants/${restaurantId}/menu/category/${encodeURIComponent(category)}`);
    return this.extractData(response);
  }

  async getCategories(restaurantId) {
    const response = await this.client.get(`/restaurants/${restaurantId}/categories`);
    return this.extractData(response);
  }

  async getMenuItem(id) {
    const response = await this.client.get(`/restaurants/menu-items/${id}`);
    return this.extractData(response);
  }

  async getCart() {
    const response = await this.client.get('/cart');
    return this.extractData(response);
  }

  async getCartById(cartId) {
    const response = await this.client.get(`/cart/${cartId}`);
    return this.extractData(response);
  }

  async addToCart(request) {
    const response = await this.client.post('/cart/items', request);
    return this.extractData(response);
  }

  async updateCartItem(menuItemId, request) {
    const response = await this.client.put(`/cart/items/${menuItemId}`, request);
    return this.extractData(response);
  }

  async removeFromCart(menuItemId) {
    const response = await this.client.delete(`/cart/items/${menuItemId}`);
    return this.extractData(response);
  }

  async clearCart() {
    const response = await this.client.delete('/cart');
    return this.extractData(response);
  }

  async createOrder(request) {
    const response = await this.client.post('/orders', request);
    return this.extractData(response);
  }

  async getUserOrders() {
    const response = await this.client.get('/orders');
    return this.extractData(response);
  }

  async getOrder(id) {
    const response = await this.client.get(`/orders/${id}`);
    return this.extractData(response);
  }

  async getOrderByNumber(orderNumber) {
    const response = await this.client.get(`/orders/number/${orderNumber}`);
    return this.extractData(response);
  }

  async cancelOrder(id, reason) {
    const response = await this.client.post(`/orders/${id}/cancel?reason=${encodeURIComponent(reason)}`);
    return this.extractData(response);
  }
}

export const api = new ApiService();