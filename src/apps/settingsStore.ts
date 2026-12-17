import { create } from "zustand";
import { onReset } from "../desktop/store";

/** System Settings' pages (D11): Global Theme, Wallpaper, About this site. */
export const PAGES = ["Global Theme", "Wallpaper", "About this site"] as const;
export type SettingsPage = (typeof PAGES)[number];

interface SettingsState {
  page: SettingsPage;
  go(page: SettingsPage): void;
}

export const useSettings = create<SettingsState>()((set) => ({
  page: "Global Theme",
  go(page) {
    set({ page });
  },
}));

// it opens on Global Theme again, as System Settings does when it is started anew
onReset("settings", () => useSettings.setState({ page: "Global Theme" }));
