import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const usePedidoStore = create(
  persist(
    (set) => ({
      activeOrderId: null,
      setActiveOrderId: (id) => set({ activeOrderId: id }),
      clearActiveOrder: () => set({ activeOrderId: null }),
    }),
    { name: 'pedido-storage' }
  )
);