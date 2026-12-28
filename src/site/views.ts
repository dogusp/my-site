import { pageOf, type Project, PROJECTS } from "../content/projects";

/** The three pages, their addresses and their names (D54, D55); under Build each project has its own (D67). */
export type View = "ask" | "climb" | "build";
export interface Place {
  view: View;
  project?: Project;
}

export const VIEWS: { view: View; name: string; hint: string; path: string; title: string }[] = [
  { view: "ask", name: "Ask", hint: "Chat", path: "/", title: "Dogus Peynirci" },
  { view: "climb", name: "Climb", hint: "CV", path: "/cv", title: "CV — Dogus Peynirci" },
  { view: "build", name: "Build", hint: "Projects", path: "/projects", title: "Projects — Dogus Peynirci" },
];
export const info = (view: View) => VIEWS.find((v) => v.view === view)!;

export function placeAt(path: string): Place {
  const at = path.replace(/\/+$/, "") || "/";
  const project = PROJECTS.find((p) => pageOf(p) === at);
  return project ? { view: "build", project } : { view: VIEWS.find((v) => v.path === at)?.view ?? "ask" };
}
export const pathOf = (p: Place) => (p.project ? pageOf(p.project) : info(p.view).path);
export const titleOf = (p: Place) => (p.project ? `${p.project.name} — Dogus Peynirci` : info(p.view).title);
