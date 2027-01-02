/** The projects' pictures, all dark (D63), from their own repositories: screenshots, and for Asya Connect its design (the people in Asya Mail's and Asya Drive's are made up). */
import drive1 from "../assets/projects/asya-drive-1.webp";
import drive2 from "../assets/projects/asya-drive-2.webp";
import drive3 from "../assets/projects/asya-drive-3.webp";
import git1 from "../assets/projects/asya-git-1.webp";
import git2 from "../assets/projects/asya-git-2.webp";
import git3 from "../assets/projects/asya-git-3.webp";
import kde1 from "../assets/projects/asya-kde-1.webp";
import kde2 from "../assets/projects/asya-kde-2.webp";
import kde3 from "../assets/projects/asya-kde-3.webp";
import cm1 from "../assets/projects/asya-connect-1.webp";
import cm2 from "../assets/projects/asya-connect-2.webp";
import cm3 from "../assets/projects/asya-connect-3.webp";
import mail1 from "../assets/projects/asya-mail-1.webp";
import mail2 from "../assets/projects/asya-mail-2.webp";
import mail3 from "../assets/projects/asya-mail-3.webp";

export const SHOTS: Record<string, { src: string; alt: string }[]> = {
  "asya-kde": [
    { src: kde1.src, alt: "Asya KDE in System Settings, dark" },
    { src: kde2.src, alt: "Asya KDE with windows side by side" },
    { src: kde3.src, alt: "Asya KDE with an editor and Dolphin, dark" },
  ],
  "asya-mail": [
    { src: mail1.src, alt: "Asya Mail’s inbox with an open message" },
    { src: mail2.src, alt: "Asya Mail’s calendar" },
    { src: mail3.src, alt: "Asya Mail’s contacts" },
  ],
  "asya-drive": [
    { src: drive1.src, alt: "Asya Drive with a SharePoint library, up to date" },
    { src: drive2.src, alt: "Asya Drive, adding a SharePoint library" },
    { src: drive3.src, alt: "Asya Drive, a file in two versions" },
  ],
  "asya-git": [
    { src: git1.src, alt: "Asya for Git, the changes in a file side by side" },
    { src: git2.src, alt: "Asya for Git’s history with an open commit" },
    { src: git3.src, alt: "Asya for Git, choosing a branch" },
  ],
  "asya-connect": [
    { src: cm1.src, alt: "the design of Asya Connect’s main window" },
    { src: cm2.src, alt: "the design of two sessions side by side" },
    { src: cm3.src, alt: "the design of the file transfer" },
  ],
};
