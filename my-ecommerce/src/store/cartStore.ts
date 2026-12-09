import { create } from "zustand";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartStore = {
  cart: CartItem[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;

  fetchCart: () => Promise<void>;
  clearCart: () => void;

  addToCart: (product: {
    id: number;
    name: string;
    price: number;
    image: string;
  }) => Promise<boolean>;

  increaseQuantity: (id: number) => Promise<void>;
  decreaseQuantity: (id: number) => Promise<void>;
  removeFromCart: (id: number) => Promise<void>;
};

export const useCartStore = create<CartStore>((set, get) => ({
  cart: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  // Load cart from MongoDB
  fetchCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/cart");

      if (!response.ok) {
        set({ isLoading: false, hasLoaded: true });
        return;
      }

      const data: CartItem[] = await response.json();
      set({ cart: data, isLoading: false, hasLoaded: true });
    } catch {
      set({
        isLoading: false,
        hasLoaded: true,
        error: "Failed to load cart",
      });
    }
  },

  clearCart: () => set({ cart: [], error: null }),

  // Add product to cart
  addToCart: async (product) => {
    set({ error: null });
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        set({ error: data?.message || "Failed to add product to cart" });
        return false;
      }

      const existingItem = get().cart.find((item) => item.id === product.id);

      if (existingItem) {
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }));
      } else {
        set((state) => ({
          cart: [...state.cart, { ...product, quantity: 1 }],
        }));
      }

      return true;
    } catch {
      set({ error: "Failed to add product to cart" });
      return false;
    }
  },

  // Increase quantity
  increaseQuantity: async (id) => {
    const item = get().cart.find((item) => item.id === id);

    if (!item) return;

    const newQuantity = item.quantity + 1;
    set({ error: null });

    const response = await fetch("/api/cart", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId: id,
        quantity: newQuantity,
      }),
    });

    if (!response.ok) {
      set({ error: "Failed to update quantity" });
      return;
    }

    set((state) => ({
      cart: state.cart.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      ),
    }));
  },

  // Decrease quantity
  decreaseQuantity: async (id) => {
    const item = get().cart.find((item) => item.id === id);

    if (!item) return;

    if (item.quantity === 1) {
      await get().removeFromCart(id);
      return;
    }

    const newQuantity = item.quantity - 1;
    set({ error: null });

    const response = await fetch("/api/cart", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId: id,
        quantity: newQuantity,
      }),
    });

    if (!response.ok) {
      set({ error: "Failed to update quantity" });
      return;
    }

    set((state) => ({
      cart: state.cart.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      ),
    }));
  },

  // Remove product from cart
  removeFromCart: async (id) => {
    set({ error: null });
    const response = await fetch("/api/cart", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId: id,
      }),
    });

    if (!response.ok) {
      set({ error: "Failed to remove product" });
      return;
    }

    set((state) => ({
      cart: state.cart.filter((item) => item.id !== id),
    }));
  },
}));
