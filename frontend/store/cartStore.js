import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DELIVERY_FEE } from '@/lib/utils';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (menuItem, quantity = 1) => {
        const items = get().items;
        const existing = items.find((i) => i._id === menuItem._id);

        if (existing) {
          set({
            items: items.map((i) =>
              i._id === menuItem._id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            ),
          });
        } else {
          set({ items: [...items, { ...menuItem, quantity }] });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((i) => i._id !== id) });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set({
          items: get().items.map((i) =>
            i._id === id ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },

      getTotal: () => {
        return get().getSubtotal() + (get().items.length > 0 ? DELIVERY_FEE : 0);
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    { name: 'cart-storage' }
  )
);

export default useCartStore;
