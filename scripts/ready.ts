/** Stops a release while a job in the CV still holds a draft (D73). The deploy runs it before it uploads. */
import { drafts } from "../src/content/cv.ts";

const left = drafts();
if (left.length) {
  console.error(`Not ready to go live, the owner's own text is missing for:\n${left.map((x) => `- ${x}`).join("\n")}`);
  process.exit(1);
}
console.log("Every job in the CV holds the owner's own text.");
