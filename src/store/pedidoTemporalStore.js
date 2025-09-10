import { create } from 'zustand';

// No usamos persistencia, el pedido es temporal.
export const usePedidoTemporalStore = create(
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

    clearPedido: () => set({ items: [] }),

    getTotal: () => {
      return get().items.reduce((total, item) => total + item.plato.precio * item.cantidad, 0);
    },
  })
);