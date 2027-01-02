/**
 * The prepared answers (Ask, D56): the suggestion cards use them as they are, and they stand in for the
 * chat's Worker when it cannot answer. Each is written from `profile.ts`, `cv.ts` and `projects.ts`.
 */
export type AnswerId = "work" | "kde" | "mail" | "drive" | "git" | "now" | "arabam" | "reach" | "all" | "easy" | "who" | "new" | "start" | "affidea" | "clonera" | "coming" | "ai";

export interface Answer {
  id: AnswerId;
  q: string;
  /** The words that lead a typed question here. The first match in the list answers. */
  match: RegExp;
  text: string;
  /** What stands under the text: companies (by name), projects (by repository), the owner's links. */
  show?: { jobs?: string[]; apps?: string[]; links?: true };
  next: AnswerId[];
}

const ALL_JOBS = ["EasyContact AI", "arabam.com", "Clonera", "Affidea", "Novatek"];
const COMING = ["asya-connect", "asya-files", "asya-terminal"];

export const ANSWERS: Answer[] = [
  { id: "kde", q: "What is Asya KDE?", match: /\bkde\b|my-?kde|theme|plasma|desktop/, text: "It’s the theme my own desktop wears: colours, icons, window decoration, terminal and editors, all from one palette.", show: { apps: ["asya-kde"] }, next: ["mail", "now", "reach"] },
  { id: "mail", q: "What is Asya Mail?", match: /asya[ -]?mail|my-?mail|mail (app|client|program)|calendar/, text: "My mail, calendar and contacts app. Your mail stays on your own computer, and it runs on Linux, Windows and macOS.", show: { apps: ["asya-mail"] }, next: ["kde", "now", "reach"] },
  { id: "drive", q: "What is Asya Drive?", match: /asya[ -]?drive|my-?drive|onedrive|sharepoint|google drive|cloud drive/, text: "My client for OneDrive, SharePoint libraries and Google Drive. Each is a folder on your own computer, and it runs on Linux, Windows and macOS.", show: { apps: ["asya-drive"] }, next: ["mail", "kde", "now"] },
  { id: "git", q: "What is Asya for Git?", match: /asya[ -]?(for[ -])?git\b|\bgit\b/, text: "My desktop client for Git repositories, at GitHub and everywhere else. It runs the git you know, on Linux, Windows and macOS.", show: { apps: ["asya-git"] }, next: ["mail", "drive", "now"] },
  { id: "coming", q: "What is still under development?", match: /my-?(cm|term|fm)\b|asya[ -]?(connect|files|terminal)\b|\bssh\b|\brdp\b|\bvnc\b|terminal|file manager/, text: "These three are under development. There is no release yet, but the plans and the code are open.", show: { apps: COMING }, next: ["all", "kde", "reach"] },
  { id: "arabam", q: "What did you do at arabam.com?", match: /arabam/, text: "I spent four years there. I joined in September 2021, when the product was a monolith, and led its move to microservices and the DevOps transformation around it, on a private cloud we ran ourselves. I left in October 2025 as DevSecOps manager.", show: { jobs: ["arabam.com"] }, next: ["easy", "work", "start"] },
  { id: "easy", q: "What do you do at EasyContact AI?", match: /easy ?contact|\bcto\b|co-?founder|your company/, text: "I’m the CTO and a co-founder. We are a startup with an AI-native call center, sold as SaaS, and I designed the product from end to end. I started in November 2025 and work remotely; the company is in Tallinn, Estonia.", show: { jobs: ["EasyContact AI"] }, next: ["ai", "arabam", "reach"] },
  { id: "ai", q: "What do you build with AI?", match: /\bai\b|artificial intelligence|langflow|\bllms?\b|language model|call cent|voice agent/, text: "An AI-native call center at EasyContact AI: AI agents talk with the callers, we build them in Langflow, and I run Gemma on our own GPUs with vLLM.", show: { jobs: ["EasyContact AI"] }, next: ["easy", "work", "reach"] },
  { id: "affidea", q: "What did you do at Affidea?", match: /affidea/, text: "I was a system administrator at Affidea for almost six years, from August 2014 to April 2020. I ran VMware and more than 50 Linux systems, and monitored infrastructure in 16 countries.", show: { jobs: ["Affidea"] }, next: ["work", "arabam", "easy"] },
  { id: "clonera", q: "What did you do at Clonera?", match: /clonera|monitoring/, text: "At Clonera I built the monitoring platform and streamed its metrics into Kafka and Druid, from April 2020 to September 2021.", show: { jobs: ["Clonera"] }, next: ["work", "arabam", "easy"] },
  { id: "start", q: "How did you start?", match: /did you start|first job|begin|novatek/, text: "As an IT specialist at Novatek, in January 2009. We solved whatever our customers’ IT needed: servers, firewalls, Exchange, Active Directory and the help desk.", show: { jobs: ["Novatek"] }, next: ["work", "arabam", "easy"] },
  { id: "reach", q: "How do I reach you?", match: /reach|contact|e-?mail|hire|linkedin|write to|talk to|message/, text: "LinkedIn is the best place to write to me. My code is on GitHub.", show: { links: true }, next: ["work", "all", "who"] },
  { id: "new", q: "What’s new in your projects?", match: /\bnew\b|latest|release|version|download/, text: "Four of my projects are out: Asya Mail, Asya Drive, Asya for Git and Asya KDE. Here is the latest version of each.", show: { apps: ["asya-mail", "asya-drive", "asya-git", "asya-kde"] }, next: ["kde", "mail", "now"] },
  { id: "now", q: "What are you working on now?", match: /working on|right now|these days|under development|next project/, text: "My job is EasyContact AI. Next to it I have three open source apps under development.", show: { apps: COMING }, next: ["all", "easy", "reach"] },
  { id: "work", q: "Where have you worked?", match: /\bwork|\bjobs?\b|career|experience|employ/, text: "At five companies since 2009. I began as an IT specialist, spent most of the years since in infrastructure, and I’m now a CTO.", show: { jobs: ALL_JOBS }, next: ["arabam", "easy", "all"] },
  { id: "all", q: "What have you built?", match: /built|build|made|project|open source|github|\basya\b|\bcode\b/, text: "Open source desktop software. Asya Mail, Asya Drive, Asya for Git and Asya KDE are released, and three more are on the way.", show: { apps: ["asya-mail", "asya-drive", "asya-git", "asya-kde"] }, next: ["kde", "mail", "now"] },
  { id: "who", q: "Who are you?", match: /\bwho\b|about you|yourself|hello|^hi\b/, text: "I’m Dogus, CTO and co-founder of EasyContact AI. I’ve worked in IT since 2009, and I write open source desktop software.", next: ["work", "all", "reach"] },
];

/** The cards on an empty chat, with the line under each question. */
export const CARDS: { id: AnswerId; sub: string; shot?: string; href: string }[] = [
  { id: "ai", sub: "Voice agents", href: "/cv" },
  { id: "work", sub: "Since 2009", href: "/cv" },
  { id: "kde", sub: "My desktop theme", shot: "asya-kde", href: "/projects/asya-kde" },
  { id: "mail", sub: "My mail app", shot: "asya-mail", href: "/projects/asya-mail" },
  { id: "now", sub: "One job, three apps", href: "/projects" },
  { id: "reach", sub: "LinkedIn and GitHub", href: "https://www.linkedin.com/in/do%C4%9Fu%C5%9F-peynirci-a18519b5/" },
];

export const UNKNOWN = {
  text: "I don’t have an answer for that yet. You could ask me on LinkedIn, or try one of these.",
  next: ["work", "all", "reach"] as AnswerId[],
};

export const byId = (id: string) => ANSWERS.find((a) => a.id === id);
/** A suggestion's own question, word for word: answered at once, without the Worker. */
export const exact = (q: string) => ANSWERS.find((a) => a.q === q);
export const match = (q: string) => exact(q) ?? ANSWERS.find((a) => a.match.test(q.toLowerCase()));
/** "show me your CV" opens Climb (D55). */
export const wantsCv = (q: string) => /(^|[^\p{L}])(cv|cv['’]?(ni|n|yi|si)|resume|résumé)(?![\p{L}])/iu.test(q);
