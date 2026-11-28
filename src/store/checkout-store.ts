"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface ActiveCheckoutSession {
  paymentId: string;
  transactionId: string;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  gatewayUrl: string;
}

interface CheckoutState {
  activeSession: ActiveCheckoutSession | null;
  setActiveSession: (session: ActiveCheckoutSession) => void;
  clearActiveSession: () => void;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      activeSession: null,
      setActiveSession: (activeSession) => set({ activeSession }),
      clearActiveSession: () => set({ activeSession: null }),
    }),
    {
      name: "fsms-active-checkout",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
