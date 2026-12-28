/**
 * The CV as steps, oldest first (Climb, D54). Companies, titles and dates come from `profile.ts`; what the
 * owner did and the tools are written here.
 *
 * `draft: true` marks a text the owner has not replaced with their own yet. The page shows it while they work
 * through the jobs; the PDF and the chat never use it, and the deploy stops while any is left (D73).
 */
import { EXPERIENCE } from "./profile.ts";

export interface Detail {
  did: string[];
  tools: string[];
  /** What only the PDF has room for. */
  more?: string[];
  draft?: boolean;
}

export interface Step {
  company: string;
  title: string;
  /** "Sep 2021", and null for the job held now. */
  from: string;
  to: string | null;
  place?: string;
  detail?: Detail;
}

/** By job title: what the owner did there and the tools they used. */
const DETAILS: Record<string, Detail> = {
  "IT Specialist": {
    did: [
      "Looked after the IT of the company’s customers, from servers to the help desk",
      "Installed and managed Active Directory and DNS",
      "Ran their Exchange mail servers and firewalls",
      "Solved the problems their users called about",
    ],
    tools: ["Windows Server", "Active Directory", "DNS", "Exchange", "Firewalls", "Help desk"],
  },
  "System Administrator": {
    did: [
      "Ran the VMware platform and more than 50 Linux systems of a healthcare company",
      "Monitored 16 countries from one central Zabbix, and travelled for installations",
      "Managed service levels for 99.99% availability, with MySQL and Linux in clusters",
      "Set up the central backup and ran 700 TB of Ceph storage",
    ],
    more: [
      "Ran Zabbix with 4 masters and 16 proxies, upgraded it from 3.0 to 4.0 and made its database highly available",
      "Installed Active Directory for Windows and Linux, and managed the Microsoft servers",
      "Installed the Veritas NetBackup appliance and the IBM storage units",
      "Scanned for vulnerabilities with Nexpose",
      "Managed incidents, changes and problems, and the service levels reported to the business",
      "Managed Google Cloud, and Docker on Google Cloud and Azure",
    ],
    tools: ["VMware", "Linux", "Active Directory", "Zabbix", "Ceph", "GlusterFS", "Ansible", "Veritas NetBackup", "Google Cloud", "Nexpose"],
  },
  "Monitoring Systems Admin & DevOps": {
    did: [
      "Built the monitoring platform and wrote its templates",
      "Streamed its metrics into Kafka and Druid in real time",
      "Automated a container platform for 28 tenants with Terraform",
      "Added single sign-on with Keycloak and application monitoring with Elastic APM",
    ],
    more: [
      "Installed and configured clusters of Docker Swarm, CephFS, Kafka with replication, and Druid",
      "Ran Traefik as the edge router and upgraded it from 1.7 to 2.4",
      "Released JBoss applications through CI/CD with Ansible AWX",
      "Connected Grafana, Liferay and Apache Superset to single sign-on",
    ],
    tools: ["Zabbix", "Prometheus", "TICK Stack", "Kafka", "Druid", "Docker Swarm", "CephFS", "Terraform", "Ansible", "Traefik", "Keycloak"],
  },
  "Senior DevOps Engineer": {
    did: [
      "Joined when the product was a monolith, and started its move to microservices",
      "Started changing how software was developed and released, across every step",
    ],
    tools: ["Kubernetes", "GitLab", "Jenkins"],
  },
  "Lead DevOps Engineer": {
    did: [
      "Led the DevOps transformation from end to end, from monolith to microservices",
      "Installed and ran every server of our private cloud, without a packaged platform such as OpenShift",
      "Managed Kubernetes, CI/CD and monitoring",
      "Ran the data systems, from PostgreSQL with Patroni to Kafka and ClickHouse",
    ],
    more: [
      "Built the delivery pipelines with GitLab, Jenkins and Argo CD, and monitoring with Prometheus and Grafana",
      "Ran Redis, Elasticsearch and Druid too, with storage on CephFS",
    ],
    tools: ["Kubernetes", "GitLab", "Jenkins", "Argo CD", "Prometheus", "Grafana", "Elasticsearch", "PostgreSQL", "Patroni", "Kafka", "Redis", "ClickHouse", "Druid", "CephFS"],
  },
  "DevSecOps Manager": {
    did: [
      "Managed a team of 5, and with it Kubernetes, CI/CD, monitoring and the data systems",
      "Covered security in the code: code and image scanning, and Vault for secrets",
      "Covered security at the edge: a WAF and penetration tests",
    ],
    tools: ["Vault", "WAF", "Code scanning", "Image scanning", "Penetration tests", "Kubernetes", "GitLab", "Argo CD", "Prometheus"],
  },
  "CTO & Co-Founder": {
    did: [
      "Co-founded the startup, and lead its product and a team of 10",
      "Designed its AI-native call center from end to end: a SaaS product with agents built in Langflow",
      "Set up Gemma on our own GPUs with vLLM",
      "Worked on noise removal, emotion in the voice and outbound calls",
      "Also designed EasyAlert, InfraWise and CallOps",
    ],
    more: [
      "Set up its Kubernetes clusters, delivery with Argo CD, and monitoring with Prometheus, Grafana and Loki",
      "Set service level objectives for calls, the API and the answer time of the language model, with alerts on each",
      "Gave the agents semantic search over a customer’s own knowledge, with embeddings in Qdrant",
    ],
    tools: ["Langflow", "vLLM", "Gemma", "Voice AI", "LiveKit", "RAG", "Qdrant", "MCP", "Kubernetes", "Argo CD", "Kafka", "PostgreSQL", "Prometheus"],
  },
};

/** The products of the company, designed by the owner (they confirmed it on 2026-12-28); what each is comes from its repository. */
export const PRODUCTS: { name: string; text: string }[] = [
  { name: "EasyContact AI", text: "An AI-native call center, sold as SaaS: AI agents answer and make the calls." },
  { name: "EasyAlert", text: "Incident management: alerts, on-call people and status pages." },
  { name: "InfraWise", text: "The infrastructure team’s portal: inventory, capacity forecasts, right-sizing and monitoring." },
  { name: "CallOps", text: "Management of phone lines and calls on LiveKit and SIP." },
];

/** The PDF's summary of skills, gathered from the jobs above. */
export const SKILLS: { name: string; items: string[] }[] = [
  { name: "AI and voice", items: ["Langflow", "vLLM", "Gemma", "RAG", "Qdrant", "MCP", "LiveKit"] },
  { name: "Platform", items: ["Kubernetes", "Docker Swarm", "Terraform", "Ansible", "Traefik", "VMware", "Linux", "Windows Server"] },
  { name: "Delivery", items: ["GitLab", "Jenkins", "Argo CD"] },
  { name: "Monitoring", items: ["Prometheus", "Grafana", "Zabbix", "TICK Stack", "Elastic APM"] },
  { name: "Data and storage", items: ["PostgreSQL", "Patroni", "Kafka", "Redis", "Elasticsearch", "ClickHouse", "Druid", "Ceph"] },
  { name: "Security", items: ["Vault", "WAF", "Code and image scanning", "Keycloak", "Nexpose", "ISO 27001"] },
];

/** From the owner's CV; they said on 2026-12-28 that the first degree is finished and the master's goes on. */
export const EXTRAS: { name: string; lines: string[] }[] = [
  { name: "Education", lines: ["Master’s in Engineering Management, Marmara University, 2017 to now", "Bachelor’s in Chemistry, Adnan Menderes University, 2010 to 2014"] },
  { name: "Languages", lines: ["English, intermediate"] },
  { name: "Certificates", lines: ["Internal auditor for ISO 27001, 22301, 9001 and 20000"] },
];

const step = (company: string, title: string, when: string, place?: string): Step => {
  const [from, to] = when.split(" – ");
  return { company, title, from, to: to === "present" ? null : to, place, detail: DETAILS[title] };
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

/** The jobs whose text is still a draft: none may go live (D73). */
export const drafts = (): string[] => STEPS.filter((s) => s.detail?.draft).map((s) => `${s.title}, ${s.company}`);
