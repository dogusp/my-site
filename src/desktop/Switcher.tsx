import { useTitle } from "../apps/titles";
import { APPS, type AppId } from "./apps";
import { AppIcon } from "./AppIcon";
import { useDesktop, workArea } from "./store";
import { WindowFrame } from "./Window";

function Caption({ app }: { app: AppId }) {
  return <span>{useTitle(app)}</span>;
}

/** A cell's thumbnail box, from my-kde's switcher: 198 x 124 inside a 214 x 172 cell. */
const THUMB = { w: 198, h: 124 };

/** my-kde's Alt+Tab (src/switcher), as drawn in S3: thumbnails of the current desktop's windows. */
export function Switcher() {
  const switcher = useDesktop((s) => s.switcher);
  const windows = useDesktop((s) => s.windows);
  const dock = useDesktop((s) => s.dock);
  const viewport = useDesktop((s) => s.viewport);
  const area = workArea({ dock, viewport });
  const pick = useDesktop((s) => s.switcherPick);
  const commit = useDesktop((s) => s.switcherCommit);
  if (!switcher) return null;

  return (
    <div className="popup switcher" role="listbox" aria-label="Windows">
      {switcher.list.map((app, i) => {
        const w = windows.find((x) => x.app === app);
        if (!w) return null;
        const rect = w.maximized ? area : w.rect;
        const scale = Math.min(THUMB.w / rect.w, THUMB.h / rect.h);
        return (
          <div
            key={app}
            className="cell"
            role="option"
            aria-selected={i === switcher.index}
            aria-label={APPS[app].name}
            onClick={() => {
              pick(i);
              commit();
            }}
          >
            <div className="cell-inner">
              <div className="thumb">
                <div className="thumb-window" style={{ width: rect.w * scale, height: rect.h * scale }}>
                  <WindowFrame
                    app={app}
                    rect={{ x: 0, y: 0, w: rect.w, h: rect.h }}
                    active={i === switcher.index}
                    maximized={w.maximized}
                    style={{ transform: `scale(${scale})` }}
                  />
                </div>
              </div>
              <div className="cell-caption">
                <AppIcon app={app} size={14} />
                <Caption app={app} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
