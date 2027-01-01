<div align="center">

<img src="packaging/icons/io.github.dogusp.AsyaDrive.svg" width="112" alt="">

# Asya Drive

**Your cloud drives, as folders on your own computer.**

A native client for OneDrive and Google Drive, for Linux, Windows and macOS. Written in Rust, drawn with Qt Quick, free and open source for good.

[User guide](docs/GUIDE.md) ·
[What's new](CHANGELOG.md) ·
[Roadmap](docs/ROADMAP.md) ·
[Report a problem](https://github.com/dogusp/asya-drive/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/main-window-dark.png">
  <img src="docs/pictures/main-window-light.png" alt="The main window: three accounts on the left, and on the right the first one, up to date, with its folder, how much of it is on this computer, its storage and what changed last">
</picture>

</div>

> **This is a first release.** With real accounts, OneDrive has been tried on Linux, Windows and macOS, and Google Drive on Linux; everything
> else is tested on all three systems against stand-ins for Microsoft and Google. Keep a copy of what you can't lose, as with any program
> that syncs.

## Why Asya Drive

- **All your drives in one window.** OneDrive, personal, work or school, and Google Drive, each with a folder of its own.
- **Made not to lose a file.** Deleted files go to the trash here and to the recycle bin there. A file that changed in two places is kept in
  both versions. When very much would be deleted at once, Asya Drive stops and asks.
- **Nobody in between.** Asya Drive talks to Microsoft and Google directly. There is no account with us, no server of ours, no telemetry and no ads.
- **SharePoint too.** With a work or school account the document libraries of your sites sync as well, each in its own folder.
- **Files that take no space until you open them.** Everything is in the folder, and a file downloads when a program opens it. Or keep
  everything on this computer; it is your choice for each account.
- **Only the folders you want.** Choose what is kept on this computer; the rest stays on the drive.
- **The same on every desktop.** GNOME, KDE Plasma, Xfce and the others show the same program, light or dark.
- **Without a desktop too.** A background service does the work, and `asya-drive-cli` controls it from a terminal.

## Have a look

|  |  |
| --- | --- |
| ![The folders of a drive with a check box for each, one of them unchecked](docs/pictures/choose-folders-light.png) | ![A file in two versions, side by side](docs/pictures/conflicts-dark.png) |
| **Choose folders.** Before anything is removed from this computer you see how much it is, and you can undo it. | **Two versions of a file.** Both are kept. Look at them when you have time, and keep one or both. |
| ![Syncing has stopped, with two answers to choose from](docs/pictures/safety-stop-light.png) | ![The settings](docs/pictures/settings-dark.png) |
| **The safety stop.** Too many deletions at once are never just carried out. | **Settings.** Few, in plain words, and they apply at once. |
| ![How much is on this computer, and what is always kept there](docs/pictures/files-here-light.png) | ![The choice between OneDrive and Google Drive](docs/pictures/add-account-dark.png) |
| **Files on this computer.** Choose what is always here, and free the space of the rest. | **Add an account.** As many as you like, of both services. You sign in on Microsoft's or Google's own page; Asya Drive never sees your password. |
| ![A SharePoint library with its folder, below the work account in the sidebar](docs/pictures/library-light.png) | ![The sites of an organisation, one of them with a library that is added](docs/pictures/add-library-dark.png) |
| **SharePoint libraries.** The files of a team, in a folder of their own below your work account. | **Add a library.** Choose among the sites you follow, search, or paste an address. |

The people and files in these pictures are made up.

## What it does

| | |
| --- | --- |
| **Two-way sync** | What you add, change, move or delete on one side is done on the other. It goes on where it stopped, also after a crash. |
| **Files on demand** | A file comes down when you open it, and takes no space before. Looking at a folder downloads nothing. Keep what you always need, and give the space of the rest back. |
| **SharePoint libraries** | With a work or school account, the libraries of your sites are folders too, each with its own page. Find a site by name, or paste its address. |
| **Google's own documents** | Docs, Sheets and Slides have no file to download, so the folder holds a link that opens each one. |
| **Files that can't sync** | Names a drive doesn't take, files in use, a full drive: listed with the reason and what to do. |
| **Considerate** | Pause and resume. On a metered network files over 10 MB wait, unless you say otherwise. |
| **On the desktop** | Starts at login, an icon in the tray where there is one, a notification when something needs you. Each can be turned off. |
| **At a terminal** | Every function in `asya-drive-cli`, with `--json` for scripts. |

Files on demand has been tried by hand with real drives on Linux, Windows and macOS.

## Installing

Download the package for your computer from the [latest release](https://github.com/dogusp/asya-drive/releases/latest):

| Your computer | Package |
| --- | --- |
| Debian 13, Ubuntu 26.04 | `.deb` |
| Fedora 45, openSUSE Tumbleweed | `.rpm` |
| Another Linux, x86-64, not older than 2022 | `.AppImage`, or `.flatpak` (without files on demand) |
| Windows 10 (1809) or newer | `.exe` |
| macOS 14.4 or newer, Apple silicon and Intel | `.dmg` |

How to install, update and remove each one is in the [guide](docs/GUIDE.md#installing).

## Privacy

- **Your sign-in stays with your system**, in its own credential store: on Linux your keyring, through the Secret Service. It is never in our
  files or logs.
- **Asya Drive calls nobody** but Microsoft and Google, and those only for the accounts you added.
- **Free for good.** No paid version, no paid features.

## Documentation

| For | Read |
| --- | --- |
| Using Asya Drive | [User guide](docs/GUIDE.md) |
| What changed, and what is to come | [Changelog](CHANGELOG.md), [roadmap](docs/ROADMAP.md) |
| How it is built inside | [Architecture](docs/ARCHITECTURE.md) |
| How it looks and behaves, and why | [Design](docs/DESIGN.md) |
| Building, testing and packaging | [Development](docs/DEVELOPMENT.md), [packaging](packaging/README.md) |

## Building it

You need Rust 1.89 or newer (from [rustup](https://rustup.rs)), Qt 6.8 or newer and a C++ compiler; [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
lists the packages for Fedora, Debian and Ubuntu, and how to run the tests.

```bash
git clone https://github.com/dogusp/asya-drive.git
cd asya-drive
cargo build --release --locked
```

The window works only with a background service that was installed properly, so building is not enough to use it:
[packaging](packaging/README.md) shows how to make a package of what you built.

**Inside:** a Rust core (accounts, providers, the sync engine) in a background service · D-Bus · Qt 6 Qt Quick with controls of our own ·
`cxx-qt` between the two · SQLite for what was synced.

## Licence

[GPL-3.0-or-later](LICENSE), with an [additional permission](ADDITIONAL-PERMISSION) for Microsoft's runtime libraries, which
the Windows package brings. The notices of the crates, fonts and icons built into the programs are in
[THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES).
