import { create } from "zustand";
import { onReset } from "../desktop/store";

/** Okular's zoom steps, around Fit Width. */
export const ZOOMS = [0.5, 0.7, 0.85, 1, 1.25, 1.5, 2];

interface OkularState {
  sidebar: boolean;
  /** null: Fit Width. */
  zoom: number | null;
  /** The scale Fit Width gives the window as it is, which the view measures. */
  fit: number;
  toggleSidebar(): void;
  setZoom(zoom: number | null): void;
  setFit(fit: number): void;
  /** The next step up or down from the current scale, Fit Width included. */
  step(by: 1 | -1): void;
}

const fresh = { sidebar: true, zoom: null as number | null };

export const useOkular = create<OkularState>()((set, get) => ({
  ...fresh,
  fit: 1,
  toggleSidebar() {
    set((s) => ({ sidebar: !s.sidebar }));
  },
  setZoom(zoom) {
    set({ zoom });
  },
  setFit(fit) {
    set({ fit });
  },
  step(by) {
    const scale = get().zoom ?? get().fit;
    const next = by > 0 ? ZOOMS.find((z) => z > scale + 0.001) : ZOOMS.findLast((z) => z < scale - 0.001);
    if (next) set({ zoom: next });
  },
}));

onReset("okular", () => useOkular.setState(fresh));
