import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../services/api';
// import type { Cart, CartItem, MenuItem, Restaurant, DeliveryAddress } from '../types';

function mapServerCart(cart, currentItems = []) {
  const existingItems = new Map(currentItems.map((item) => [item.menuItemId, item]));
  return (cart?.items || []).map((item) => {
    const previous = existingItems.get(item.menuItemId);
    const menuItem = {
      ...previous?.menuItem,
      id: item.menuItemId,
      restaurantId: cart.restaurantId,
      name: item.name,
      imageUrl: item.imageUrl,
      price: item.unitPrice,
      isVegetarian: item.isVegetarian,
      preparationTimeMinutes: item.preparationTimeMinutes,
    };

    return {
      id: item.menuItemId,
      menuItemId: item.menuItemId,
      menuItem,
      quantity: item.quantity,
      price: item.unitPrice,
      totalPrice: item.totalPrice,
      specialInstructions: item.specialInstructions,
    };
  });
}

export const useCartStore = create((set, get) => ({
      cart: null,
      cartItems: [],
      restaurant: null,
      isCartLoading: true,
      isCartOpen: false,

      setCart: (cart, restaurant) => set((state) => ({
        cart,
        isCartLoading: false,
        cartItems: mapServerCart(cart, state.cartItems),
        restaurant: cart?.restaurantId
          ? restaurant || (state.restaurant?.id === cart.restaurantId
            ? state.restaurant
            : { id: cart.restaurantId, name: '', cuisineType: '' })
          : null,
      })),

      setRestaurant: (restaurant) => set({ restaurant }),
      setCartLoading: (isCartLoading) => set({ isCartLoading }),

      addItem: async (menuItem, quantity = 1) => {
        const { restaurant } = get();
        if (restaurant && menuItem.restaurantId !== restaurant.id) {
          throw new Error('Please clear your cart before ordering from another restaurant.');
        }
        const cart = await api.addToCart({ menuItemId: menuItem.id, quantity });
        const cartItems = mapServerCart(cart, get().cartItems);
        const cartItem = cartItems.find((item) => item.menuItemId === menuItem.id);
        if (cartItem) cartItem.menuItem = { ...cartItem.menuItem, ...menuItem };
        set({
          cart,
          cartItems,
          restaurant: restaurant || { id: menuItem.restaurantId, name: '', cuisineType: '' },
        });
      },

      updateQuantity: async (menuItemId, quantity) => {
        const cart = quantity <= 0
          ? await api.removeFromCart(menuItemId)
          : await api.updateCartItem(menuItemId, { quantity });
        set((state) => ({
          cart,
          cartItems: mapServerCart(cart, state.cartItems),
          restaurant: cart?.items?.length ? state.restaurant : null,
        }));
      },

      removeItem: async (menuItemId) => {
        const cart = await api.removeFromCart(menuItemId);
        set((state) => ({
          cart,
          cartItems: mapServerCart(cart, state.cartItems),
          restaurant: cart?.items?.length ? state.restaurant : null,
        }));
      },

      clearCart: async ({ sync = true } = {}) => {
        if (sync) await api.clearCart();
        set({ cartItems: [], restaurant: null, cart: null, isCartLoading: false });
      },

      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),

      getTotalItems: () => get().cartItems.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () => Number(
        get().cart?.subtotal
        ?? get().cartItems.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0)
      ),
    }));

export const useUserStore = create(
  persist(
    (set) => ({
      userId: 2,
      userName: 'John Doe',
      deliveryAddresses: [
        {
          addressLine1: '123 Main Street',
          addressLine2: 'Apt 4B',
          city: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
          contactName: 'John Doe',
          contactPhone: '9876543210',
        },
      ],
      setUser: (userId, userName) => {
        api.setUserId(userId);
        set({ userId, userName });
      },
      addAddress: (address) => set((state) => ({ deliveryAddresses: [...state.deliveryAddresses, address] })),
      removeAddress: (index) => set((state) => ({ deliveryAddresses: state.deliveryAddresses.filter((_, i) => i !== index) })),
    }),
    {
      name: 'food-delivery-user',
      version: 2,
      migrate: (state) => ({ ...state, userId: 2, userName: 'John Doe' }),
    }
  )
);

export const useUIStore = create((set) => ({
  isLoading: false,
  searchQuery: '',
  selectedCategory: null,
  setLoading: (isLoading) => set({ isLoading }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
}));