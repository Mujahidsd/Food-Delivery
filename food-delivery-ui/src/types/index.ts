export interface Restaurant {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  cuisineType: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  phoneNumber: string;
  email: string;
  openingTime: string;
  closingTime: string;
  deliveryRadiusKm: number;
  minimumOrderAmount: number;
  deliveryFee: number;
  averageRating: number;
  totalReviews: number;
  isActive: boolean;
  isOpen: boolean;
  isOpenNow: boolean;
  menuItems?: MenuItem[];
}

export interface MenuItem {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isAvailable: boolean;
  preparationTimeMinutes: number;
  calories?: number;
  sortOrder: number;
}

export interface CartItem {
  id: number;
  menuItemId: number;
  menuItem: MenuItem;
  quantity: number;
  price: number;
  totalPrice: number;
}

export interface Cart {
  cartId: string;
  userId: number;
  restaurantId?: number;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  totalItems: number;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface DeliveryAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  contactName: string;
  contactPhone: string;
}

export interface OrderItem {
  id: number;
  menuItemId: number;
  menuItemName: string;
  menuItemImageUrl?: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY_FOR_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'WALLET' | 'CASH_ON_DELIVERY';

export interface Delivery {
  id: number;
  orderId: number;
  deliveryPartnerId?: number;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  status: string;
  assignedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  estimatedDeliveryTime?: string;
}

export interface Payment {
  id: number;
  orderId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  paidAt?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  userName: string;
  restaurantId: number;
  restaurantName: string;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  deliveryFee: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  deliveryAddress: DeliveryAddress;
  specialInstructions?: string;
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  createdAt: string;
  updatedAt: string;
  payment?: Payment;
  delivery?: Delivery;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errorCode?: string;
  timestamp: string;
}

export interface CreateOrderRequest {
  deliveryAddress: DeliveryAddress;
  specialInstructions?: string;
  paymentMethod: PaymentMethod;
}

export interface AddToCartRequest {
  menuItemId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  imageUrl: string;
  restaurantCount: number;
}