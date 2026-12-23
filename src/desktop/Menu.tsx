import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { glyphs } from "../generated/glyphs";
import { Glyph, type GlyphName } from "./Glyph";

/** One line of a menu; "-" is the room between two groups (my-kde draws no lines). */
export interface MenuEntry {
  text: string;
  key?: string;
  icon?: string;
  /** A menu of its own hangs on it. */
  sub?: boolean;
  /** A check mark's state, when the item is one to switch. */
  toggle?: boolean;
  run?: () => void;
  /** A download, for the one item that hands over a file. */
  href?: string;
}
export type MenuList = (MenuEntry | "-")[];

const usable = (i: MenuEntry | "-"): i is MenuEntry => i !== "-" && !!(i.run || i.href);

/**
 * A menu in my-kde's look: the raised glass, 28 px rows, the accent's selected row under the pointer or
 * the keys. What the site cannot do has no `run` and stands grey (D51).
 */
export function Menu({
  items,
  label,
  style,
  onClose,
  onSide,
}: {
  items: MenuList;
  label: string;
  style?: CSSProperties;
  onClose(): void;
  /** Left and Right, which go to the neighbour menu on a menu bar. */
  onSide?(by: 1 | -1): void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus({ preventScroll: true });
    // the keys go back to where they were, unless what was chosen took them
    return () => {
      if (!document.activeElement || document.activeElement === document.body || box.current?.contains(document.activeElement))
        before?.focus({ preventScroll: true });
    };
  }, []);

  function step(by: 1 | -1) {
    const at = items.map((it, i) => (usable(it) ? i : -1)).filter((i) => i >= 0);
    if (!at.length) return;
    const now = at.indexOf(current);
    setCurrent(at[now < 0 ? (by > 0 ? 0 : at.length - 1) : (now + by + at.length) % at.length]);
  }
  function choose(i: number) {
    const it = items[i];
    if (!it || !usable(it)) return;
    onClose();
    it.run?.();
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowDown") step(1);
    else if (e.key === "ArrowUp") step(-1);
    else if (e.key === "ArrowRight" && onSide) onSide(1);
    else if (e.key === "ArrowLeft" && onSide) onSide(-1);
    else if (e.key === "Escape" || e.key === "Tab") onClose();
    else if (e.key === "Enter" || e.key === " ") {
      const it = items[current];
      if (it && it !== "-" && it.href) box.current?.querySelector<HTMLElement>(`[data-item="${current}"]`)?.click();
      else choose(current);
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }

  return (
    <div
      ref={box}
      className="menu"
      role="menu"
      aria-label={label}
      aria-activedescendant={current >= 0 ? `menu-item-${current}` : undefined}
      tabIndex={-1}
      style={style}
      onKeyDown={onKey}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerLeave={() => setCurrent(-1)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((it, i) => {
        if (it === "-") return <div key={i} className="menu-gap" role="separator" />;
        const on = usable(it);
        const content = (
          <>
            <span className="menu-icon">
              {it.toggle !== undefined
                ? it.toggle && <Glyph name="object-select" />
                : it.icon && it.icon in glyphs && <Glyph name={it.icon as GlyphName} />}
            </span>
            <span className="menu-text">{it.text}</span>
            {it.sub ? <Glyph name="pan-end" /> : it.key && <kbd>{it.key}</kbd>}
          </>
        );
        const props = {
          id: `menu-item-${i}`,
          "data-item": i,
          className: "menu-row" + (i === current ? " current" : ""),
          role: it.toggle !== undefined ? "menuitemcheckbox" : "menuitem",
          "aria-checked": it.toggle,
          "aria-disabled": on ? undefined : true,
          onPointerEnter: () => setCurrent(on ? i : -1),
        } as const;
        return it.href ? (
          <a key={i} {...props} href={it.href} download tabIndex={-1} onClick={onClose}>
            {content}
          </a>
        ) : (
          <div key={i} {...props} onClick={() => choose(i)}>
            {content}
          </div>
        );
      })}
    </div>
  );
}

/** A press outside, or the window losing focus, closes what is open, as Plasma's popups close. */
export function useDismiss(box: React.RefObject<HTMLElement | null>, close: () => void) {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) latest.current();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") latest.current();
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [box]);
}
