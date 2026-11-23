"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Priority } from "@/types/api";

export interface RequestWizardDraft {
  categoryId: string;
  priority: Priority;
  title: string;
  description: string;
  address: string;
  city: string;
  contactPhone: string;
  preferredDate: string;
  preferredTime: string;
}

const getDefaultDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
};

const INITIAL_DRAFT: RequestWizardDraft = {
  categoryId: "",
  priority: "MEDIUM",
  title: "",
  description: "",
  address: "",
  city: "Dhaka",
  contactPhone: "",
  preferredDate: getDefaultDate(),
  preferredTime: "10:00",
};

interface RequestWizardState {
  step: 1 | 2 | 3;
  draft: RequestWizardDraft;
  setStep: (step: 1 | 2 | 3) => void;
  updateDraft: (patch: Partial<RequestWizardDraft>) => void;
  resetDraft: () => void;
}

export const useRequestWizardStore = create<RequestWizardState>()(
  persist(
    (set) => ({
      step: 1,
      draft: INITIAL_DRAFT,
      setStep: (step) => set({ step }),
      updateDraft: (patch) =>
        set((state) => ({
          draft: { ...state.draft, ...patch },
        })),
      resetDraft: () =>
        set({
          step: 1,
          draft: { ...INITIAL_DRAFT, preferredDate: getDefaultDate() },
        }),
    }),
    {
      name: "fsms-request-wizard",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
