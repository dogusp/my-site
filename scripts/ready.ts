/** Stops a release while the CV still holds example text or gaps (D60). The deploy runs it before it uploads. */
import { missing } from "../src/content/cv.ts";

const left = missing();
if (left.length) {
  console.error(`Not ready to go live, the CV still needs:\n${left.map((x) => `- ${x}`).join("\n")}`);
  process.exit(1);
}
console.log("The CV has no example text left.");
