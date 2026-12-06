import { create } from 'zustand';

export type Lang = 'id' | 'en';
export type SpotId = 'about' | 'skills' | 'ai' | 'iot' | 'journey' | 'contact';

type V3 = [number, number, number];

export interface Spot {
  id: SpotId;
  /** Camera position and look-at target when focused. */
  cam: V3;
  target: V3;
}

export const SPOTS: Record<SpotId, Spot> = {
  about: { id: 'about', cam: [0.3, 2.9, 6.9], target: [-1.95, 1.0, 1.3] },
  skills: { id: 'skills', cam: [2.6, 2.9, 6.9], target: [0.3, 1.0, 1.3] },
  ai: { id: 'ai', cam: [0.4, 7.2, -13.6], target: [-4.6, 2.3, -3.4] },
  iot: { id: 'iot', cam: [8.2, 4.0, 7.2], target: [4.45, 1.3, 0.6] },
  journey: { id: 'journey', cam: [4.0, 6.6, -13.2], target: [0, 1.6, -3.2] },
  contact: { id: 'contact', cam: [10.0, 5.2, 3.6], target: [5.4, 2.2, -3.0] },
};

interface CityState {
  lang: Lang;
  night: boolean;
  autoRotate: boolean;
  hovered: SpotId | null;
  selected: SpotId | null;
  setLang: (l: Lang) => void;
  setNight: (n: boolean) => void;
  setAutoRotate: (a: boolean) => void;
  hover: (id: SpotId | null) => void;
  select: (id: SpotId | null) => void;
}

const initialLang: Lang =
  typeof navigator !== 'undefined' && !navigator.language?.toLowerCase().startsWith('id') ? 'en' : 'id';

export const useCity = create<CityState>((set) => ({
  lang: initialLang,
  night: true,
  autoRotate: true,
  hovered: null,
  selected: null,
  setLang: (lang) => set({ lang }),
  setNight: (night) => set({ night }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  hover: (hovered) => set({ hovered }),
  select: (selected) => set({ selected }),
}));
