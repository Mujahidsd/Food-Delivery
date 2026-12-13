import { create } from 'zustand';
import { persist } from 'zustand/middleware';
// import type { Cart, CartItem, MenuItem, Restaurant, DeliveryAddress } from '../types';

export const useCartStore = create(
  persist(
    (set, get) => ({
      cart: null,
      cartItems: [],
      restaurant: null,
      isCartOpen: false,

      setCart: (cart) => set({ cart, cartItems: cart?.items || [] }),

      setRestaurant: (restaurant) => set({ restaurant }),

      addItem: (menuItem, quantity) => {
        const { cartItems, restaurant } = get();
        if (restaurant && menuItem.restaurantId !== restaurant.id) {
          return;
        }
        const existingItem = cartItems.find((item) => item.menuItemId === menuItem.id);
        if (existingItem) {
          get().updateQuantity(menuItem.id, existingItem.quantity + quantity);
        } else {
          const newItem = {
            id: Date.now(),
            menuItemId: menuItem.id,
            menuItem,
            quantity,
            price: menuItem.price,
            totalPrice: menuItem.price * quantity,
          };
          set({
            cartItems: [...cartItems, newItem],
            restaurant: restaurant || { id: menuItem.restaurantId, name: '', cuisineType: '' },
          });
        }
      },

      updateQuantity: (menuItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(menuItemId);
          return;
        }
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.menuItemId === menuItemId
              ? { ...item, quantity, totalPrice: item.price * quantity }
              : item
          ),
        }));
      },

      removeItem: (menuItemId) => {
        set((state) => {
          const newItems = state.cartItems.filter((item) => item.menuItemId !== menuItemId);
          return {
            cartItems: newItems,
            restaurant: newItems.length === 0 ? null : state.restaurant,
          };
        });
      },

      clearCart: () => set({ cartItems: [], restaurant: null, cart: null }),

      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),

      getTotalItems: () => get().cartItems.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () => get().cartItems.reduce((sum, item) => sum + item.totalPrice, 0),
    }),
    {
      name: 'food-delivery-cart',
      partialize: (state) => ({
        cartItems: state.cartItems,
        restaurant: state.restaurant,
      }),
    }
  )
);

export const useUserStore = create(
  persist(
    (set) => ({
      userId: 1,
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
      setUser: (userId, userName) => set({ userId, userName }),
      addAddress: (address) => set((state) => ({ deliveryAddresses: [...state.deliveryAddresses, address] })),
      removeAddress: (index) => set((state) => ({ deliveryAddresses: state.deliveryAddresses.filter((_, i) => i !== index) })),
    }),
    {
      name: 'food-delivery-user',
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