import { lazy, Suspense, useEffect, useState } from "react";

const Desktop = lazy(() => import("./Desktop"));

/**
 * The desktop starts on a wide screen with a mouse (D10). Astro hydrates this island only when the
 * page's media query matches (client:media), so a phone never downloads the desktop; once it runs,
 * the one-page site under it steps aside.
 */
export default function DesktopGate() {
  // nothing on the server: the HTML stays the one-page site, and the desktop comes with its script
  const [on, setOn] = useState(false);
  useEffect(() => {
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
