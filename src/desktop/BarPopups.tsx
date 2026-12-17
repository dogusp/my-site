import { useEffect, useRef, useState, type ReactNode } from "react";
import { Glyph } from "./Glyph";
import { useDesktop } from "./store";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface Day {
  date: Date;
  inMonth: boolean;
  today: boolean;
}

/** Six weeks from the Monday on or before the 1st, as Plasma's month view lays a month out. */
export function monthGrid(year: number, month: number, today: Date): Day[] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(year, month, 1 - lead + i);
    return {
      date,
      inMonth: date.getMonth() === month,
      today:
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate(),
    };
  });
}

/** The twelve years Plasma's Years page shows: the decade, with a year either side. */
export function decade(year: number): number[] {
  const start = Math.floor(year / 10) * 10 - 1;
  return Array.from({ length: 12 }, (_, i) => start + i);
}

/** A press anywhere outside closes the popup, as a Plasma popup closes when it loses focus; so does Escape. */
function useDismiss(box: React.RefObject<HTMLElement | null>) {
  const setPopup = useDesktop((s) => s.setPopup);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setPopup(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopup(null);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [box, setPopup]);
}

type View = "Days" | "Months" | "Years";

/** The clock's month calendar (my-kde's org.mykde.clockdrawer, Plasma's MonthView; D32, reference/10). */
export function Calendar() {
  const box = useRef<HTMLElement>(null);
  useDismiss(box);
  const [today] = useState(() => new Date());
  const [shown, setShown] = useState(() => ({ year: today.getFullYear(), month: today.getMonth() }));
  const [view, setView] = useState<View>("Days");
  useEffect(() => box.current?.focus(), []);

  const step = (by: number) =>
    setShown(({ year, month }) => {
      if (view === "Months") return { year: year + by, month };
      if (view === "Years") return { year: year + 10 * by, month };
      const d = new Date(year, month + by, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  const title =
    view === "Days"
      ? MONTHS[shown.month] + (shown.year !== today.getFullYear() ? " " + shown.year : "")
      : view === "Months"
        ? String(shown.year)
        : `${decade(shown.year)[1]} – ${decade(shown.year)[10]}`;
  const unit = view === "Days" ? "month" : view === "Months" ? "year" : "decade";

  let grid: ReactNode;
  if (view === "Days") {
    grid = (
      <div className="cal-days" role="grid" aria-label={`${MONTHS[shown.month]} ${shown.year}`}>
        <div role="row" className="cal-row">
          {WEEKDAYS.map((w) => (
            <span key={w} role="columnheader" className="cal-head">
              {w}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, r) => (
          <div role="row" className="cal-row" key={r}>
            {monthGrid(shown.year, shown.month, today)
              .slice(r * 7, r * 7 + 7)
              .map((d) => (
                <span
                  key={d.date.toISOString()}
                  role="gridcell"
                  className={"cal-day" + (d.inMonth ? "" : " outside") + (d.today ? " today" : "")}
                  aria-current={d.today ? "date" : undefined}
                  aria-label={`${d.date.getDate()} ${MONTHS[d.date.getMonth()]} ${d.date.getFullYear()}`}
                >
                  {d.date.getDate()}
                </span>
              ))}
          </div>
        ))}
      </div>
    );
  } else {
    const cells =
      view === "Months"
        ? MONTHS.map((m, i) => ({
            label: m.slice(0, 3),
            current: shown.year === today.getFullYear() && i === today.getMonth(),
            outside: false,
            pick: () => {
              setShown({ year: shown.year, month: i });
              setView("Days");
            },
          }))
        : decade(shown.year).map((y, i) => ({
            label: String(y),
            current: y === today.getFullYear(),
            outside: i === 0 || i === 11,
            pick: () => {
              setShown({ year: y, month: shown.month });
              setView("Months");
            },
          }));
    grid = (
      <div className="cal-picks">
        {cells.map((c) => (
          <button
            key={c.label}
            type="button"
            className={"cal-pick" + (c.current ? " today" : "") + (c.outside ? " outside" : "")}
            aria-current={c.current ? "date" : undefined}
            onClick={c.pick}
          >
            {c.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <section ref={box} className="popup bar-popup calendar" role="dialog" aria-label="Calendar" tabIndex={-1}>
      <div className="cal-top">
        <h2 className="cal-title">{title}</h2>
        <button type="button" className="icon-button small" aria-label={`Previous ${unit}`} onClick={() => step(-1)}>
          <Glyph name="go-previous" />
        </button>
        <button
          type="button"
          className="text-button cal-today"
          onClick={() => {
            setShown({ year: today.getFullYear(), month: today.getMonth() });
            setView("Days");
          }}
        >
          Today
        </button>
        <button type="button" className="icon-button small" aria-label={`Next ${unit}`} onClick={() => step(1)}>
          <Glyph name="go-next" />
        </button>
      </div>
      <div className="cal-tabs" role="tablist" aria-label="View">
        {(["Days", "Months", "Years"] as View[]).map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
      </div>
      {grid}
    </section>
  );
}

/**
 * The tray's overflow (Plasma's system tray; D32, reference/11 and 12): only Notifications is in it
 * (D20). Its own page has a back arrow, Do not disturb, and says when nothing is unread.
 */
export function TrayPopup() {
  const box = useRef<HTMLElement>(null);
  useDismiss(box);
  const popup = useDesktop((s) => s.popup);
  const setPopup = useDesktop((s) => s.setPopup);
  const dnd = useDesktop((s) => s.dnd);
  const toggleDnd = useDesktop((s) => s.toggleDnd);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), [popup]);

  return (
    <section ref={box} className="popup bar-popup tray-popup" role="dialog" aria-label="Status and Notifications">
      {popup === "tray" ? (
        <>
          <div className="tray-top">
            <h2>Status and Notifications</h2>
          </div>
          <div className="tray-grid">
            <button ref={first} type="button" className="tray-entry" onClick={() => setPopup("notifications")}>
              <Glyph name="notification-inactive" size={22} />
              Notifications
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="tray-top">
            <button
              ref={first}
              type="button"
              className="icon-button small"
              aria-label="Back"
              onClick={() => setPopup("tray")}
            >
              <Glyph name="go-previous" />
            </button>
            <h2>Notifications</h2>
          </div>
          <button type="button" role="switch" aria-checked={dnd} className="switch small" onClick={toggleDnd}>
            <span className="switch-track" aria-hidden="true">
              <span className="switch-knob" />
            </span>
            Do not disturb
          </button>
          <div className="tray-empty">
            <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
              <circle cx="48" cy="48" r="48" fill="var(--positive)" />
              <path
                d="M28 49l13 13 27-27"
                fill="none"
                stroke="var(--raised)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p>No unread notifications</p>
          </div>
        </>
      )}
    </section>
  );
}
