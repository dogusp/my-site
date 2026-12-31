/**
 * The site in plain text for AI agents (llmstxt.org, D79): who the owner is, every job, the projects and where each
 * page is. Made from the same content as the pages, so it cannot say anything else.
 */
import { EXTRAS, PRODUCTS, STEPS } from "../content/cv";
import { ABOUT, CV_PDF, LINKS, NAME, ROLE, SITE } from "../content/profile";
import { downloads, SYSTEMS, systemsOf } from "../content/downloads";
import { pageOf, PROJECTS, repoUrl } from "../content/projects";

const at = (path: string) => new URL(path, SITE).href;
const jobs = STEPS.toReversed().map((s) => {
  const d = s.detail?.draft ? undefined : s.detail;
  return [
    `### ${s.title}, ${s.company}`,
    `${s.from} to ${s.to ?? "now"}${s.place ? `, ${s.place}` : ""}`,
    ...(d ? [[...d.did, ...(d.more ?? [])].map((x) => `- ${x}`).join("\n"), `Tools: ${d.tools.join(", ")}`] : []),
  ].join("\n\n");
});

export const GET = () =>
  new Response(
    [
      `# ${NAME}`,
      `> ${ROLE}. ${ABOUT}`,
      ...jobs,
      "### Products at EasyContact AI",
      PRODUCTS.map((p) => `- ${p.name}: ${p.text}`).join("\n"),
      ...EXTRAS.flatMap((x) => [`### ${x.name}`, x.lines.map((l) => `- ${l}`).join("\n")]),
      "## Open source projects",
      PROJECTS.map((p) => `- [${p.name}](${at(pageOf(p))}): ${p.text} Written in ${p.stack}, GPL-3.0, ${p.release ? `released${p.release.files ? `, with downloads for ${systemsOf(downloads(p.release.files)).map((s) => SYSTEMS[s]).join(", ")}` : ""}` : "under development"}. Source: ${repoUrl(p)}`).join("\n"),
      "## Pages",
      [`- [Ask](${at("/")}): questions and answers about ${NAME}`, `- [CV](${at("/cv")}): every job, with what was done and the tools`, `- [CV as a PDF](${at(CV_PDF)})`, `- [Projects](${at("/projects")}): the open source projects with their latest releases`].join("\n"),
      "## Contact",
      `- [LinkedIn](${LINKS.linkedin})\n- [GitHub](${LINKS.github})`,
    ].join("\n\n") + "\n",
    { headers: { "content-type": "text/plain; charset=utf-8" } },
  );
