import { describe, expect, it } from "vitest";
import { downloads, fileUrl, systemIn, systemsOf, urlOf } from "../../src/content/downloads";
import { PROJECTS } from "../../src/content/projects";
import { merge } from "../../src/site/useReleases";

const files = (...names: string[]) => names.map((name) => ({ name, size: "1 MB" }));
const mail = PROJECTS.find((p) => p.repo === "asya-mail")!;

describe("the downloads", () => {
  it("are read from the names of Asya Mail 1.3.0's files, and nothing but what can be installed", () => {
    const d = downloads(files("asya-mail-1.3.0-1.fc45.x86_64.rpm", "asya-mail-1.3.0-sources.tar", "asya-mail-1.3.0-universal.dmg", "asya-mail-1.3.0-x86_64-setup.exe", "asya-mail-1.3.0-x86_64.AppImage", "asya-mail-1.3.0-x86_64.AppImage.zsync", "asya-mail-1.3.0-x86_64.flatpak", "asya-mail_1.3.0-1_amd64.deb", "SHA256SUMS"));
    expect(systemsOf(d)).toEqual(["windows", "macos", "linux"]);
    expect(d.windows!.map((x) => x.ending)).toEqual([".exe"]);
    expect(d.macos!.map((x) => x.ending)).toEqual([".dmg"]);
    expect(d.linux!.map((x) => `${x.label} ${x.ending}`)).toEqual(["Debian, Ubuntu .deb", "Fedora .rpm", "Flatpak .flatpak", "AppImage .AppImage"]);
  });
  it("tell processors apart and leave packages for developers out", () => {
    const d = downloads(files("a-1-x64.msi", "a-1-arm64.msi", "a-1.src.rpm", "a-debuginfo-1.x86_64.rpm", "a-1.x86_64.rpm"));
    expect(d.windows!.map((x) => x.label)).toEqual(["Windows", "Windows, ARM"]);
    expect(d.linux!.map((x) => x.label)).toEqual(["RPM"]);
    expect(systemsOf(downloads(files("SHA256SUMS")))).toEqual([]);
    expect(systemsOf(downloads(undefined))).toEqual([]);
  });
  it("keep the packages of one system together, and lead to all of them", () => {
    const names = ["asya-drive", "asya-drive-daemon", "asya-drive-cli"];
    const d = downloads(files(...names.map((n) => `${n}_1.0.0-1.debian13_amd64.deb`), ...names.map((n) => `${n}_1.0.0-1.ubuntu26.04_amd64.deb`), ...names.map((n) => `${n}-1.0.0-1.fc45.x86_64.rpm`), ...names.map((n) => `${n}-1.0.0-1.x86_64.rpm`), "asya-drive-1.0.0.tar.xz"), PROJECTS.find((p) => p.repo === "asya-drive")!.rpm);
    expect(d.linux!.map((x) => [x.label, x.files.length])).toEqual([["Debian 13", 3], ["Ubuntu 26.04", 3], ["Fedora", 3], ["openSUSE", 3]]);
    const drive = PROJECTS.find((p) => p.repo === "asya-drive")!;
    expect(urlOf(drive, { version: "v1.0.0", date: "", news: [] }, d.linux![0])).toBe("https://github.com/dogusp/asya-drive/releases/tag/v1.0.0");
  });
  it("lead to the project's own release, whatever a file is called", () => {
    expect(fileUrl(mail, { version: "v1.3.0", date: "", news: [] }, { name: "../../evil/x.exe", size: "" })).toBe("https://github.com/dogusp/asya-mail/releases/download/v1.3.0/..%2F..%2Fevil%2Fx.exe");
  });
  it("know the visitor's system, and that a phone is none", () => {
    expect(systemIn("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows");
    expect(systemIn("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("macos");
    expect(systemIn("Mozilla/5.0 (X11; Linux x86_64; rv:152.0)")).toBe("linux");
    for (const phone of ["(Linux; Android 16; Pixel)", "(iPhone; CPU iPhone OS 19_0 like Mac OS X)"]) expect(systemIn(phone)).toBeNull();
  });
  it("follow a new release, and never stay with an old version's files", () => {
    const base = { "asya-mail": mail.release! };
    const next = { version: "v9.0.0", date: "2027-01-05" };
    expect(merge(base, { "asya-mail": { ...next, files: files("a.exe") } })["asya-mail"].files).toHaveLength(1);
    expect(merge(base, { "asya-mail": next })["asya-mail"].files).toBeUndefined();
    const same = { version: mail.release!.version, date: mail.release!.date };
    expect(merge(base, { "asya-mail": same })["asya-mail"].files).toEqual(mail.release!.files);
    expect(merge(base, { "asya-mail": { ...same, files: [null, { name: "a.exe", size: "<b>" }] as never } })["asya-mail"].files).toEqual([]);
  });
});

it("the projects stand in the order the owner chose", () => {
  expect(PROJECTS.map((p) => p.name)).toEqual(["Asya Mail", "Asya Drive", "Asya for Git", "Asya Connect", "Asya Files", "Asya Terminal", "Asya KDE"]);
});
