"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (newItem) => {
        const key = `${newItem.id}-${newItem.selectedSize || "nosize"}-${newItem.selectedColor || "nocolor"}`;
        set((state) => {
          const existing = state.items.find((i) => i.cartItemId === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.cartItemId === key ? { ...i, quantity: i.quantity + 1 } : i,
              ),
            };
          }
          return {
            items: [...state.items, { ...newItem, quantity: 1, cartItemId: key }],
          };
        });
      },

      removeItem: (cartItemId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => i.cartItemId !== cartItemId && i.id !== cartItemId,
          ),
        })),

      incrementItem: (cartItemId) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.cartItemId === cartItemId || i.id === cartItemId
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        })),

      decrementItem: (cartItemId) =>
        set((state) => ({
          items: state.items.map((i) =>
            (i.cartItemId === cartItemId || i.id === cartItemId) &&
            i.quantity > 1
              ? { ...i, quantity: i.quantity - 1 }
              : i,
          ),
        })),

      clearCart: () => set({ items: [] }),

      // Current store-wide sale ({ percentOff, endsAt } or null); not persisted.
      sale: null,

      // Items remember their full price and the sale % they were priced at,
      // so a sale that starts, changes or ends after they were added is
      // reflected before checkout. Items added before sales existed have no
      // fullPrice and were priced at full price.
      applySale: (sale) =>
        set((state) => {
          const percent = sale?.percentOff || 0;
          return {
            sale,
            items: state.items.map((i) => {
              if ((i.salePercent || 0) === percent) return i;
              const fullPrice = i.fullPrice ?? i.price;
              return {
                ...i,
                fullPrice,
                salePercent: percent,
                price: Math.round((fullPrice * (100 - percent)) / 100),
              };
            }),
          };
        }),

      refreshSale: async () => {
        try {
          const res = await fetch("/api/store-sale");
          if (!res.ok) return;
          const data = await res.json();
          get().applySale(data.sale);
        } catch {
          // Leave prices as they are if the sale status can't be fetched.
        }
      },
    }),
    {
      name: "kavan-cart",
      partialize: (state) => ({ items: state.items }),
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            },
      ),
    },
  ),
);
