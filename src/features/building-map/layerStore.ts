import { create } from 'zustand';

export type Layer = 'all' | 'power' | 'cooling' | 'network';

interface LayerState {
  layer: Layer;
  setLayer: (l: Layer) => void;
}

export const useLayer = create<LayerState>((set) => ({
  layer: 'all',
  setLayer: (layer) => set({ layer }),
}));
