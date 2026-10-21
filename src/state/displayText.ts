import { create } from "zustand";

interface DisplayTextState {
  byFont: Record<string, string>;
  languageByFont: Record<string, string>;
  setText: (id: string, text: string) => void;
  setSample: (id: string, text: string, language: string) => void;
}

export const useDisplayText = create<DisplayTextState>((set) => ({
  byFont: {},
  languageByFont: {},
  setText: (id, text) => set((state) => ({ byFont: { ...state.byFont, [id]: text } })),
  setSample: (id, text, language) => set((state) => ({
    byFont: { ...state.byFont, [id]: text }, languageByFont: { ...state.languageByFont, [id]: language },
  })),
}));
