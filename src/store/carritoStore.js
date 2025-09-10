import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCarritoStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (newItem) => {
        const { items } = get();
        const existingItemIndex = items.findIndex(
          item => item.plato.id === newItem.plato.id && item.notas === newItem.notas
        );

        if (existingItemIndex > -1) {
          const updatedItems = [...items];
          updatedItems[existingItemIndex].cantidad += newItem.cantidad;
          set({ items: updatedItems });
        } else {
          set({ items: [...items, newItem] });
        }
      },

      removeItem: (platoId, notas) => {
        set({
          items: get().items.filter(
            item => !(item.plato.id === platoId && item.notas === notas)
          ),
        });
      },

      updateQuantity: (platoId, notas, cantidad) => {
        if (cantidad <= 0) {
          get().removeItem(platoId, notas);
        } else {
          set({
            items: get().items.map(item =>
              item.plato.id === platoId && item.notas === notas
                ? { ...item, cantidad }
                : item
            ),
          });
        }
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        return get().items.reduce((total, item) => total + item.plato.precio * item.cantidad, 0);
      },

      // --- SOLUCIÓN: AÑADIMOS ESTA NUEVA FUNCIÓN ---
      // Suma las cantidades de todos los items en el carrito.
      // Ej: 2 pizzas y 3 bebidas => itemCount = 5
      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.cantidad, 0);
      },
    }),
    {
      name: 'carrito-storage',
    }
  )
);