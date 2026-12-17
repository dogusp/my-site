import { describe, expect, it } from "vitest";
import { githubRoute, githubTitle, isGitHub, languageColour, monthYear, shortDate } from "../../src/apps/github";
import { tabTitle } from "../../src/apps/Firefox";
import { inFirefox } from "../../src/apps/links";

describe("GitHub in Firefox (D44)", () => {
  it("reads an address as a profile, a repository or neither", () => {
    expect(githubRoute("https://github.com/dogusp")).toEqual({ kind: "profile", user: "dogusp" });
    expect(githubRoute("https://github.com/dogusp/")).toEqual({ kind: "profile", user: "dogusp" });
    expect(githubRoute("https://github.com/dogusp/my-kde")).toEqual({ kind: "repo", user: "dogusp", repo: "my-kde" });
    expect(githubRoute("https://github.com/dogusp/my-kde.git")).toEqual({ kind: "repo", user: "dogusp", repo: "my-kde" });
    expect(githubRoute("https://github.com/dogusp/my-kde/blob/main/LICENSE")).toEqual({ kind: "other" });
    expect(githubRoute("https://github.com/")).toEqual({ kind: "other" });
    expect(githubRoute("https://github.com/pricing")).toEqual({ kind: "other" });
    expect(githubRoute("https://gitlab.com/dogusp")).toEqual({ kind: "other" });
  });
  it("names the tab by the path", () => {
    expect(githubTitle("https://github.com/dogusp")).toBe("dogusp");
    expect(tabTitle("https://github.com/dogusp/my-kde", null, "http://localhost")).toBe("dogusp/my-kde");
    expect(isGitHub("https://www.github.com/x")).toBe(true);
  });
  it("keeps profiles and repositories in Firefox and sends GitHub's other pages to a new tab (D43)", () => {
    expect(inFirefox("https://github.com/dogusp/my-kde")).toBe(true);
    expect(inFirefox("https://github.com/dogusp/my-kde/blob/main/LICENSE")).toBe(false);
  });
  it("writes dates as the desktop does", () => {
    expect(shortDate("2026-12-17T09:04:49Z")).toBe("17 Dec 2026");
    expect(monthYear("2025-07-16T20:06:37Z")).toBe("July 2025");
    expect(languageColour("Rust")).toBe("#dea584");
    expect(languageColour("Brainfuck")).toBe("#9aa3b2");
  });
});
