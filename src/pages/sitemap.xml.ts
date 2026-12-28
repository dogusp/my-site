/** The pages a search engine should know; `/print/*` are only what the build prints from. */
import { SITE } from "../content/profile";
import { pageOf, PROJECTS } from "../content/projects";
import { VIEWS } from "../site/views";

export const GET = () => {
  const urls = [...VIEWS.map((v) => v.path), ...PROJECTS.map(pageOf)].map((p) => `  <url><loc>${new URL(p, SITE).href}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, { headers: { "content-type": "application/xml" } });
};
