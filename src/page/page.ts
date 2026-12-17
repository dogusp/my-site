/**
 * The one-page site's script (D36): the light/dark switch, the screenshot's Dark and Light, Copy.
 * Without JavaScript none of them shows and the colours follow prefers-color-scheme.
 */
export type Variant = "dark" | "light";

/** The variant the page shows now: the switch's choice, or the system's. */
export function currentVariant(root: HTMLElement, prefersLight: boolean): Variant {
  const set = root.dataset.variant;
  if (set === "dark" || set === "light") return set;
  return prefersLight ? "light" : "dark";
}

export function setupPage(doc: Document = document): void {
  const root = doc.documentElement;
  const light = () => window.matchMedia("(prefers-color-scheme: light)").matches;
  for (const el of doc.querySelectorAll<HTMLElement>("[data-js]")) el.hidden = false;

  const img = doc.querySelector<HTMLImageElement>("[data-shot]");
  const picks = [...doc.querySelectorAll<HTMLButtonElement>("[data-shot-pick]")];
  const showShot = (v: Variant) => {
    // once chosen, the picture no longer follows the system's scheme
    doc.querySelector("[data-shot-source]")?.remove();
    if (img) {
      img.src = `/mykde/screenshots/${v}-dock.jpg`;
      img.alt = `my-kde, ${v}, with the dock`;
    }
    for (const b of picks) b.setAttribute("aria-pressed", String(b.dataset.shotPick === v));
  };
  const shown = currentVariant(root, light());
  for (const b of picks) {
    b.setAttribute("aria-pressed", String(b.dataset.shotPick === shown));
    b.addEventListener("click", () => showShot(b.dataset.shotPick as Variant));
  }

  doc.querySelector("[data-switch]")?.addEventListener("click", () => {
    const next: Variant = currentVariant(root, light()) === "dark" ? "light" : "dark";
    root.dataset.variant = next;
    showShot(next);
  });

  const copy = doc.querySelector<HTMLButtonElement>("[data-copy]");
  const block = doc.querySelector<HTMLElement>("[data-install]");
  copy?.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(block?.dataset.install ?? "");
    copy.textContent = "Copied";
  });
}
