import { create } from "zustand";

interface DisplayTextState {
  byFont: Record<string, string>;
  setText: (id: string, text: string) => void;
}

export const useDisplayText = create<DisplayTextState>((set) => ({
  byFont: {},
  setText: (id, text) => set((state) => ({ byFont: { ...state.byFont, [id]: text } })),
}));
