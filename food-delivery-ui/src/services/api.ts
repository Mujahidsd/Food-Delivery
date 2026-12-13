import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import type { ApiResponse, Restaurant, MenuItem, Cart, Order, CreateOrderRequest, AddToCartRequest, UpdateCartItemRequest } from '../types';

const API_BASE_URL = '/api';

class ApiService {
  private client: AxiosInstance;
  private userId: number = 1;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    this.client.interceptors.request.use((config) => {
      config.headers['X-User-Id'] = this.userId.toString();
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiResponse<unknown>>) => {
        const message = error.response?.data?.message || error.message || 'An error occurred';
        return Promise.reject(new Error(message));
      }
    );
  }

  setUserId(userId: number) {
    this.userId = userId;
  }

  private extractData<T>(response: AxiosResponse<ApiResponse<T>>): T {
    return response.data.data;
  }

  async getRestaurants(city?: string): Promise<Restaurant[]> {
    const url = city ? `/restaurants/city/${encodeURIComponent(city)}` : '/restaurants';
    const response = await this.client.get<ApiResponse<Restaurant[]>>(url);
    return this.extractData(response);
  }

  async getRestaurant(id: number): Promise<Restaurant> {
    const response = await this.client.get<ApiResponse<Restaurant>>(`/restaurants/${id}`);
    return this.extractData(response);
  }

  async searchRestaurants(query: string): Promise<Restaurant[]> {
    const response = await this.client.get<ApiResponse<Restaurant[]>>(`/restaurants/search?q=${encodeURIComponent(query)}`);
    return this.extractData(response);
  }

  async getRestaurantsByCuisine(cuisine: string): Promise<Restaurant[]> {
    const response = await this.client.get<ApiResponse<Restaurant[]>>(`/restaurants/cuisine/${encodeURIComponent(cuisine)}`);
    return this.extractData(response);
  }

  async getMenu(restaurantId: number): Promise<MenuItem[]> {
    const response = await this.client.get<ApiResponse<MenuItem[]>>(`/restaurants/${restaurantId}/menu`);
    return this.extractData(response);
  }

  async getMenuByCategory(restaurantId: number, category: string): Promise<MenuItem[]> {
    const response = await this.client.get<ApiResponse<MenuItem[]>>(`/restaurants/${restaurantId}/menu/category/${encodeURIComponent(category)}`);
    return this.extractData(response);
  }

  async getCategories(restaurantId: number): Promise<string[]> {
    const response = await this.client.get<ApiResponse<string[]>>(`/restaurants/${restaurantId}/categories`);
    return this.extractData(response);
  }

  async getMenuItem(id: number): Promise<MenuItem> {
    const response = await this.client.get<ApiResponse<MenuItem>>(`/restaurants/menu-items/${id}`);
    return this.extractData(response);
  }

  async getCart(): Promise<Cart> {
    const response = await this.client.get<ApiResponse<Cart>>('/cart');
    return this.extractData(response);
  }

  async getCartById(cartId: string): Promise<Cart> {
    const response = await this.client.get<ApiResponse<Cart>>(`/cart/${cartId}`);
    return this.extractData(response);
  }

  async addToCart(request: AddToCartRequest): Promise<Cart> {
    const response = await this.client.post<ApiResponse<Cart>>('/cart/items', request);
    return this.extractData(response);
  }

  async updateCartItem(menuItemId: number, request: UpdateCartItemRequest): Promise<Cart> {
    const response = await this.client.put<ApiResponse<Cart>>(`/cart/items/${menuItemId}`, request);
    return this.extractData(response);
  }

  async removeFromCart(menuItemId: number): Promise<Cart> {
    const response = await this.client.delete<ApiResponse<Cart>>(`/cart/items/${menuItemId}`);
    return this.extractData(response);
  }

  async clearCart(): Promise<void> {
    await this.client.delete<ApiResponse<void>>('/cart');
  }

  async createOrder(request: CreateOrderRequest): Promise<Order> {
    const response = await this.client.post<ApiResponse<Order>>('/orders', request);
    return this.extractData(response);
  }

  async getUserOrders(): Promise<Order[]> {
    const response = await this.client.get<ApiResponse<Order[]>>('/orders');
    return this.extractData(response);
  }

  async getOrder(id: number): Promise<Order> {
    const response = await this.client.get<ApiResponse<Order>>(`/orders/${id}`);
    return this.extractData(response);
  }

  async getOrderByNumber(orderNumber: string): Promise<Order> {
    const response = await this.client.get<ApiResponse<Order>>(`/orders/number/${orderNumber}`);
    return this.extractData(response);
  }

  async cancelOrder(id: number, reason: string): Promise<Order> {
    const response = await this.client.post<ApiResponse<Order>>(`/orders/${id}/cancel?reason=${encodeURIComponent(reason)}`);
    return this.extractData(response);
  }
}

export const api = new ApiService();