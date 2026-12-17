import { lazy, Suspense, useEffect, useState } from "react";

const Desktop = lazy(() => import("./Desktop"));

/** Inside another page, as in the desktop's own Firefox, the site is the one-page site: no desktop in the desktop. */
export const framed = (): boolean => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

/**
 * The desktop starts on a wide screen with a mouse (D10), and not inside a frame (D42). Astro hydrates this island only when the
 * page's media query matches (client:media), so a phone never downloads the desktop; once it runs,
 * the one-page site under it steps aside.
 */
export default function DesktopGate() {
  // nothing on the server: the HTML stays the one-page site, and the desktop comes with its script
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (framed()) return;
    setOn(true);
    document.documentElement.dataset.mode = "desktop";
    return () => {
      delete document.documentElement.dataset.mode;
    };
  }, []);
  if (!on) return null;
  return (
    <Suspense fallback={null}>
      <Desktop />
    </Suspense>
  );
}
