<div align="center">

<img src="app/icons/asya-files.svg" width="112" alt="">

# Asya Files

**A file manager with two panes, for Linux, Windows and macOS.**

Everything can be done from the keyboard, and with the mouse too. It is made so that an interrupted copy or move doesn't cost you a file.

[Download](https://github.com/dogusp/asya-files/releases) ·
[User guide](docs/guide/README.md) ·
[What's new](CHANGELOG.md) ·
[Report a problem](https://github.com/dogusp/asya-files/issues)

</div>

<!-- picture: main window, two panes, sidebar open, a few files selected; dark and light, as <picture> with both -->

> **There is no release yet.** The first one will be 1.0.0. Until then the download page is empty, and what stands here and in the guide
> describes the code as it is written. It has not been tried as a finished program.

## What it does

| | |
| --- | --- |
| **Two panes, tabs, sidebar** | Two folders side by side, each pane with its own tabs. Two sets of keys to choose from, and every key can be changed. |
| **Copying and moving** | Jobs wait in a queue. A question holds up only the file it is about. After a crash or a power cut you can go on or take it back. |
| **Trash and undo** | Deleted and replaced files go to your system's trash, where there is one. Undo takes back copying, moving, renaming and more. |
| **One field** | `Ctrl+K` goes to a folder, finds a file and runs a command. |
| **Search** | By name, or by what is inside the files. It always says what it left out. |
| **Quick look** | `Space` shows pictures, PDF files, text and more without opening them. |
| **Servers** | SFTP through the OpenSSH of your system, with your own keys and settings. SMB for Windows shares and NAS boxes. |
| **Archives** | They open like folders. Files can be put into zip, tar and 7z archives and taken out of them. |
| **git** | A letter beside each changed file, and the branch. Asya Files only reads. |
| **Many files at once** | Rename them by a pattern, compare two folders and match them, see what fills a disk. |

No account, no ads, no telemetry, and no server of ours. Asya Files talks to the servers you open, and to GitHub only when you ask for a
new version.

## Getting it

All packages will be on the [release page](https://github.com/dogusp/asya-files/releases). Take the one for your computer:

| Your computer | Package |
| --- | --- |
| Windows 10 or 11 | `asya-files-…-setup.exe` |
| macOS 14.4 or newer, Apple silicon or Intel | `asya-files-…-universal.dmg` |
| Fedora 45 | `asya-files-…fc45.x86_64.rpm` |
| openSUSE Tumbleweed | the other `.rpm` |
| Debian 13 | `asya-files_…debian13_amd64.deb` |
| Ubuntu 26.04 | `asya-files_…ubuntu26.04_amd64.deb` |
| Any other Linux | the `.AppImage` or the `.flatpak` |

Windows and Linux need a 64-bit Intel or AMD processor. On other versions of Linux the `.rpm` and the `.deb` don't fit: take the AppImage
or the Flatpak. The Flatpak can do [a little less](docs/guide/flatpak.md).

How to install each of them, step by step: [Installing](docs/guide/installing.md).

### Windows and macOS warn at the first start

The packages carry no paid signature, so Windows and macOS don't know who made them, and say so. Check the download first (below). Then
allow it once:

- **Windows:** "Windows protected your PC" → **More info** → **Run anyway**.
- **macOS:** drag Asya Files to Applications and open it. In the message choose **Done**, not "Move to Trash". Then open System Settings →
  Privacy & Security and press **Open Anyway** beside "Asya Files was blocked".

macOS asks again for each new version you download, and Windows can.

### Is the file the right one?

Download `SHA256SUMS` from the same page into the same folder, and compare:

```bash
sha256sum --check --ignore-missing SHA256SUMS        # Linux
shasum -a 256 --check --ignore-missing SHA256SUMS    # macOS
```

It has to say `OK`. On Windows, in PowerShell, compare the long number with the line in that file:

```powershell
Get-FileHash .\asya-files-*-setup.exe
```

This shows that the file is the one on the page. From which workflow and which commit of this repository it came, GitHub can tell, with its
program [`gh`](https://cli.github.com) and a login at GitHub:

```bash
gh attestation verify THE-FILE --repo dogusp/asya-files --signer-workflow dogusp/asya-files/.github/workflows/release.yml
```

More about this: [SECURITY.md](SECURITY.md).

## User guide

| | |
| --- | --- |
| [Installing](docs/guide/installing.md) | Each system, updating, removing |
| [Panes, tabs and keys](docs/guide/panes-and-keys.md) | Finding your way, and a table of all keys |
| [Copying and moving](docs/guide/copying.md) | Conflicts, pausing, going on after a crash |
| [Trash and undo](docs/guide/trash-and-undo.md) | What comes back, and what doesn't |
| [Servers](docs/guide/servers.md) | SFTP and SMB, passwords, host keys |
| [Archives](docs/guide/archives.md) | Opening, changing and unpacking |
| [Searching](docs/guide/searching.md) | By name and by content |
| [Quick look](docs/guide/quick-look.md) | What can be shown, and what can't |
| [git](docs/guide/git.md) | The letters, and other people's repositories |
| [Comparing and matching folders](docs/guide/comparing.md) | Making one folder like another |
| [Renaming many files](docs/guide/renaming.md) | Patterns, find and replace, as text |
| [What fills the disk](docs/guide/disk-usage.md) | The largest folders and files |
| [Settings](docs/guide/settings.md) | All of them, page by page |
| [In the Flatpak](docs/guide/flatpak.md) | What works less there |
| [On macOS: Full Disk Access](docs/guide/macos.md) | When macOS keeps a folder closed |
| [Good to know: the limits](docs/guide/limits.md) | Cases in which Asya Files can't be sure |

## Reporting a problem

Open an [issue](https://github.com/dogusp/asya-files/issues). Settings → About → **Copy details** has the version and the system to paste
there; no file, server or person is named in it. Issues are public, so please use made-up names.

**A hole in the security** doesn't belong in an issue. Report it in private: on GitHub under **Security** → **Report a vulnerability**. See
[SECURITY.md](SECURITY.md).

## Building it

You need Rust 1.96 or newer, Qt 6.8 or newer (Base and Declarative, with what is needed to build against them) and a C++ compiler; on Linux
also `lld`. In the folder of the source:

```bash
for program in asya-files-helper asya-files-askpass asya-files; do
    cargo build --locked --release --package "$program" --bin "$program"
done
```

The three programs have to stay in one folder. How the packages are made is in [packaging/README.md](packaging/README.md), and how the
program is built inside in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Licence

Free software under the [GNU General Public License, version 3 or later](LICENSE), with an
[additional permission](ADDITIONAL-PERMISSION) for Microsoft's runtime libraries, which the Windows installer needs.
