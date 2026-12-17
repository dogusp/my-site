import { colours } from "../theme/mykde";

/**
 * The desktop, a React island (D3). B1 only proves the island and the theme reach the page;
 * the bar, the dock and the windows come in B2.
 */
export default function Desktop() {
  const c = colours("dark");
  return <div data-desktop style={{ position: "fixed", inset: 0, background: c.bg0 }} />;
}
