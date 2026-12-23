import { useLayoutEffect, useRef } from "react";
import { Glyph } from "../desktop/Glyph";
import { Cv } from "../cv/Cv";
import { openUrl } from "./links";
import { useOkular } from "./okularStore";

const PAGE_W = 794;

/**
 * Okular 26.12.0 with the CV (D41), measured from the real app: the toolbar (sidebar, zoom,
 * Fit Width, View Mode; the page and its count; Browse, Text Selection, the highlighter), the Thumbnails
 * sidebar and the page. File › Save As… on the bar (D51) gives the PDF; the CV's links open in Firefox.
 */
export function Okular() {
  const { sidebar, zoom, fit } = useOkular();
  const { toggleSidebar, setZoom, setFit, step } = useOkular.getState();
  const view = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const measure = () => setFit(Math.max(0.3, (el.clientWidth - 40) / PAGE_W));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sidebar, setFit]);

  const scale = zoom ?? fit;

  return (
    <div className="okular">
      <div className="toolbar okular-toolbar">
        <button
          type="button"
          className={"icon-button" + (sidebar ? " checked" : "")}
          aria-label="Show Sidebar"
          title="Show Sidebar"
          aria-pressed={sidebar}
          onClick={() => toggleSidebar()}
        >
          <Glyph name="sidebar-show" />
        </button>
        <button type="button" className="icon-button" aria-label="Zoom In" title="Zoom In" onClick={() => step(1)}>
          <Glyph name="zoom-in" />
        </button>
        <button type="button" className="icon-button" aria-label="Zoom Out" title="Zoom Out" onClick={() => step(-1)}>
          <Glyph name="zoom-out" />
        </button>
        <button type="button" className="combo okular-zoom" title="Zoom: back to Fit Width" onClick={() => setZoom(null)}>
          {zoom === null ? "Fit Width" : `${Math.round(zoom * 100)}%`}
        </button>
        <span className="okular-tool" aria-hidden="true">
          <Glyph name="view-pages-single" />
          View Mode
          <Glyph name="pan-down" />
        </span>
        <span className="okular-pages" aria-label="Page 1 of 1">
          <Glyph name="go-up" />
          <span className="okular-page">1</span>
          of&nbsp;&nbsp;1
          <Glyph name="go-down" />
        </span>
        <span className="okular-tool checked" aria-hidden="true">
          <Glyph name="transform-move" />
          Browse
        </span>
        <span className="okular-tool" aria-hidden="true">
          <Glyph name="edit-select-text" />
          Text Selection
          <Glyph name="pan-down" />
        </span>
        <span className="okular-tool" aria-hidden="true">
          <Glyph name="draw-highlight" />
          Yellow Highlighter
          <Glyph name="pan-down" />
        </span>
      </div>

      <div className="okular-main">
        {sidebar && (
          <aside className="okular-side" aria-label="Thumbnails">
            <div className="okular-tabs" aria-hidden="true">
              <span className="checked">
                <Glyph name="view-preview" />
              </span>
              <span>
                <Glyph name="draw-freehand" />
              </span>
              <span className="accent">
                <Glyph name="bookmarks" />
              </span>
            </div>
            <h3>Thumbnails</h3>
            <div className="okular-search" aria-hidden="true">
              <span>Search…</span>
              <Glyph name="filter" />
            </div>
            <div className="okular-thumb" aria-hidden="true">
              <div className="okular-thumb-page">
                <div style={{ zoom: 0.2 }}>
                  <Cv />
                </div>
              </div>
              <span>1</span>
            </div>
          </aside>
        )}
        <div className="okular-view" ref={view} tabIndex={0} aria-label="Dogus-Peynirci-CV.pdf">
          <div className="okular-sheet" style={{ zoom: scale }}>
            <Cv onLink={openUrl} />
          </div>
        </div>
      </div>
    </div>
  );
}
