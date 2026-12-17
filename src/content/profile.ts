/**
 * The owner, as Welcome Center, the desktop's card, the CV (in Okular and as a PDF) and the phone page
 * show them (D39 to D41). The experience is the owner's LinkedIn, as they gave it on 2026-12-17; the text
 * was written from it and approved by the owner the same day.
 */

export const NAME = "Dogus Peynirci";
export const ROLE = "CTO & Co-Founder, EasyContact AI";
export const SITE = "https://doguspeynirci.com";

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/do%C4%9Fu%C5%9F-peynirci-a18519b5/",
  github: "https://github.com/dogusp",
  mykde: "https://github.com/dogusp/my-kde",
} as const;

/** About me (Welcome Center, About this site, the phone page): what the owner does, then the site. */
export const ABOUT: string[] = [
  "I'm the CTO and co-founder of EasyContact AI. I have worked in IT since 2009 and spent most of those years in " +
    "infrastructure: almost six years as a system administrator at Affidea, monitoring and DevOps at Clonera, then " +
    "four years at arabam.com, where I went from senior DevOps engineer to lead DevOps engineer and DevSecOps manager.",
  "This site shows my open source projects as apps on a desktop. my-kde, the theme it is dressed in, is the desktop " +
    "I work in every day.",
];

/** The card on the wallpaper: shorter, as the role stands above it. */
export const CARD =
  "In IT since 2009: system administration at Affidea, monitoring and DevOps at Clonera, DevOps and DevSecOps at " +
  "arabam.com. my-kde is the desktop I work in every day.";

/** The CV's About: the same story, the role already being in its header. */
export const CV_ABOUT =
  "I have worked in IT since 2009 and spent most of those years in infrastructure: almost six years as a system " +
  "administrator at Affidea, monitoring and DevOps at Clonera, then four years at arabam.com, where I went from " +
  "senior DevOps engineer to lead DevOps engineer and DevSecOps manager. doguspeynirci.com shows my open source " +
  "projects as apps on a desktop; my-kde, the theme it is dressed in, is the desktop I work in every day.";

export interface Role {
  title: string;
  when: string;
  where?: string;
}

export interface Job {
  company: string;
  when: string;
  /** "Full-time", and where, when LinkedIn gives them. */
  note?: string;
  /** One role, or the roles held there, newest first. */
  title?: string;
  roles?: Role[];
}

export const EXPERIENCE: Job[] = [
  { company: "EasyContact AI", title: "CTO & Co-Founder", when: "Nov 2025 – present", note: "Full-time · Tallinn, Estonia · Remote" },
  {
    company: "arabam.com",
    when: "Sep 2021 – Oct 2025",
    note: "Full-time",
    roles: [
      { title: "DevSecOps Manager", when: "Feb 2025 – Oct 2025", where: "Istanbul, Türkiye" },
      { title: "Lead DevOps Engineer", when: "Dec 2021 – Feb 2025", where: "Ataşehir, Istanbul, Türkiye" },
      { title: "Senior DevOps Engineer", when: "Sep 2021 – Dec 2021", where: "Istanbul, Türkiye" },
    ],
  },
  { company: "Clonera", title: "Monitoring Systems Admin & DevOps", when: "Apr 2020 – Sep 2021", note: "Full-time" },
  { company: "Affidea", title: "System Administrator", when: "Aug 2014 – Apr 2020" },
  { company: "Novatek Bilgisayar Sistemleri", title: "IT Specialist", when: "Jan 2009 – Jun 2010" },
];

/** The CV as a PDF, made from /cv/ after the build (scripts/cv-pdf.ts). */
export const CV_PDF = "/Dogus-Peynirci-CV.pdf";
