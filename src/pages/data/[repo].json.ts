/** The same as a project's page holds, for a visitor who comes to it from another page of the site. */
import { type Project, PROJECTS } from "../../content/projects";
import { docsOf } from "../../github/copy";

export const getStaticPaths = () => PROJECTS.map((p) => ({ params: { repo: p.repo }, props: { p } }));
export const GET = ({ props }: { props: { p: Project } }) => new Response(JSON.stringify(docsOf(props.p)), { headers: { "content-type": "application/json" } });
