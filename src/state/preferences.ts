import { create } from "zustand";

export const usePreferences = create<{
  sampleLanguage: string;
  setSampleLanguage: (language: string) => void;
}>((set) => ({
  sampleLanguage: "en",
  setSampleLanguage: (sampleLanguage) => set({ sampleLanguage }),
}));
