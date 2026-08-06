"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    price: number;
    discountPrice?: number;
    images: string[];
    stock: number;
    slug: string;
  };
  quantity: number;
  variant?: {
    size?: string;
    color?: string;
  };
}

interface CouponInfo {
  code: string;
  discountType: "flat" | "percentage";
  discountValue: number;
  discount: number;
}

interface CartStore {
  items: CartItem[];
  coupon: CouponInfo | null;
  isLoggedIn: boolean;

  // Actions
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setCoupon: (coupon: CouponInfo | null) => void;
  setIsLoggedIn: (loggedIn: boolean) => void;

  // Computed
  getSubtotal: () => number;
  getItemCount: () => number;
  getDiscount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      isLoggedIn: false,

      setItems: (items) => set({ items }),

      addItem: (item) =>
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.product._id === item.product._id
          );
          if (existingIndex > -1) {
            const newItems = [...state.items];
            newItems[existingIndex].quantity += item.quantity;
            return { items: newItems };
          }
          return { items: [...state.items, item] };
        }),

      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((i) => i._id !== itemId && i.product._id !== itemId),
        })),

      updateQuantity: (itemId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i._id !== itemId) };
          }
          return {
            items: state.items.map((i) =>
              i._id === itemId ? { ...i, quantity } : i
            ),
          };
        }),

      clearCart: () => set({ items: [], coupon: null }),

      setCoupon: (coupon) => set({ coupon }),

      setIsLoggedIn: (loggedIn) => set({ isLoggedIn: loggedIn }),

      getSubtotal: () => {
        const { items } = get();
        return items.reduce((total, item) => {
          const price = item.product.discountPrice || item.product.price;
          return total + price * item.quantity;
        }, 0);
      },

      getItemCount: () => {
        const { items } = get();
        return items.reduce((count, item) => count + item.quantity, 0);
      },

      getDiscount: () => {
        const { coupon } = get();
        return coupon?.discount || 0;
      },
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({
        items: state.isLoggedIn ? [] : state.items,
        coupon: state.coupon,
      }),
    }
  )
);
