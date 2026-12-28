/**
 * The CV as steps, oldest first (Climb, D54). Companies, titles and dates come from `profile.ts`; what the
 * owner did, the results and the tools are written here.
 *
 * `example: true` marks text the owner has not given yet: the page labels it "Example" and the deploy
 * stops while any is left (D60, scripts/ready.ts).
 */
import { EXPERIENCE } from "./profile.ts";

export interface Detail {
  did: string[];
  results: { figure: string; label: string }[];
  tools: string[];
  example: boolean;
}

export interface Step extends Detail {
  company: string;
  title: string;
  /** "Sep 2021", and null for the job held now. */
  from: string;
  to: string | null;
  place?: string;
}

const DETAILS: Record<string, Detail> = {
  "IT Specialist": {
    did: ["Set up and repaired computers and office networks", "Answered support calls, on site and by phone", "Kept the list of devices and licences"],
    results: [{ figure: "00", label: "computers looked after" }, { figure: "00", label: "customers supported" }],
    tools: ["Windows", "Networking", "Hardware"],
    example: true,
  },
  "System Administrator": {
    did: ["Ran the servers, the network and the backups", "Moved old servers to virtual machines", "Wrote the steps for getting back after a failure"],
    results: [{ figure: "00", label: "servers run" }, { figure: "00%", label: "uptime over a year" }],
    tools: ["Windows Server", "Linux", "Virtual machines", "Backups"],
    example: true,
  },
  "Monitoring Systems Admin & DevOps": {
    did: ["Built the monitoring for customers’ systems", "Tuned alerts until each one needed an action", "Automated the setup of new servers"],
    results: [{ figure: "00", label: "systems monitored" }, { figure: "00%", label: "fewer false alerts" }],
    tools: ["Monitoring", "Linux", "Automation"],
    example: true,
  },
  "Senior DevOps Engineer": {
    did: ["Took over the build and release pipelines", "Moved services into containers", "Wrote down how each service is released"],
    results: [{ figure: "00", label: "services moved" }, { figure: "00 min", label: "from commit to live" }],
    tools: ["CI/CD", "Containers", "Linux"],
    example: true,
  },
  "Lead DevOps Engineer": {
    did: ["Led the DevOps team and planned its work", "Ran the platform behind the site and the apps", "Made releases routine for every product team"],
    results: [{ figure: "00", label: "people in the team" }, { figure: "00", label: "releases a week" }],
    tools: ["Kubernetes", "CI/CD", "Monitoring", "Cloud"],
    example: true,
  },
  "DevSecOps Manager": {
    did: ["Brought security checks into every release", "Managed the people, the budget and the plan", "Ran the response when something broke"],
    results: [{ figure: "00%", label: "of releases scanned" }, { figure: "00 days", label: "to close a finding" }],
    tools: ["Security scanning", "Kubernetes", "Secrets"],
    example: true,
  },
  "CTO & Co-Founder": {
    did: ["Set the technical direction and lead engineering", "Choose what we build, buy and leave out", "Hire the team and work next to it"],
    results: [{ figure: "00", label: "engineers in the team" }, { figure: "00", label: "customers live" }],
    tools: ["AI", "Kubernetes", "Architecture", "Hiring"],
    example: true,
  },
};

/** What the owner will give; null is shown as "To be added" and stops the deploy too. */
export const EXTRAS: { name: string; text: string | null }[] = [
  { name: "Education", text: null },
  { name: "Languages", text: null },
  { name: "Certificates", text: null },
];

/** The photo's file in `public/`, or null while there is none. */
export const PHOTO: string | null = null;

const step = (company: string, title: string, when: string, place?: string): Step => {
  const [from, to] = when.split(" – ");
  const detail = DETAILS[title];
  if (!detail) throw new Error(`cv.ts has no details for "${title}"`);
  return { company, title, from, to: to === "present" ? null : to, place, ...detail };
};

/** "Istanbul, Türkiye" is enough of "Ataşehir, Istanbul, Türkiye" on the page. */
const city = (where?: string) => where?.split(", ").slice(-2)[0];

/** "Full-time · Tallinn, Estonia · Remote" → "Tallinn, Estonia, remote" */
const placeOf = (note?: string) => {
  const parts = note?.split(" · ").slice(1) ?? [];
  return parts.length ? parts.map((p, i) => (i ? p.toLowerCase() : p)).join(", ") : undefined;
};

/** "Novatek Bilgisayar Sistemleri" is Novatek on the steps. */
export const shortName = (company: string) => (company.startsWith("Novatek") ? "Novatek" : company);

export const STEPS: Step[] = EXPERIENCE.flatMap((job) =>
  job.roles
    ? job.roles.map((r) => step(job.company, r.title, r.when, city(r.where)))
    : [step(shortName(job.company), job.title!, job.when, placeOf(job.note))],
).reverse();

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const month = (s: string) => {
  const [m, y] = s.split(" ");
  return Number(y) * 12 + MONTHS.indexOf(m);
};

/** The time in a job as LinkedIn counts it, both months included: "3 yrs 3 mos". */
export function duration(from: string, to: string | null, now: Date): string {
  const n = (to ? month(to) : now.getFullYear() * 12 + now.getMonth()) - month(from) + 1;
  const years = Math.floor(n / 12);
  const months = n % 12;
  const part = (v: number, one: string) => (v ? `${v} ${one}${v > 1 ? "s" : ""}` : "");
  return [part(years, "yr"), part(months, "mo")].filter(Boolean).join(" ");
}

/** What is still missing before the CV may go live (D60). */
export const missing = (): string[] => [
  ...STEPS.filter((s) => s.example).map((s) => `${s.title}, ${s.company}: example text`),
  ...EXTRAS.filter((x) => x.text === null).map((x) => x.name),
  ...(PHOTO === null ? ["Photo"] : []),
];
