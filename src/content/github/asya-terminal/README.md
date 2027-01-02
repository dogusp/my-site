# Asya Terminal

A terminal emulator for Linux, Windows and macOS, written in Rust with a Qt Quick interface.

**Not released yet.** The code of the first version, 1.0.0, is being written and has never been built, so there is nothing to
download and nothing below has been tried in a running program. What is planned: [docs/ROADMAP.md](docs/ROADMAP.md).

## What version 1.0.0 is to do

- Show for each command how it ended and how long it took, and copy, fold or compare what it printed. For bash, zsh, fish and
  PowerShell, without changing your files.
- Ask before it ends a command that still runs, and open again with the same tabs, splits and folders. Programs end with the window.
- Treat what a program prints as untrusted: it cannot read the clipboard, open a link or run anything by itself. A paste that could
  surprise you is shown first.
- Tabs, splits, a drop-down window, workspaces, picking by letter, notices when a command ends or waits, search in the commands you ran
  (off at first), covering what looks like a secret, pictures (kitty graphics and Sixel).
- No telemetry, no account, no server.

## Install

Once it is released: `.deb`, `.rpm`, AppImage and Flatpak for Linux, `.exe` for Windows and `.dmg` for macOS, on the
[releases page](https://github.com/dogusp/asya-terminal/releases). The files will not be signed with a paid certificate;
[Installing and removing](docs/guide/install.md) says how to check them and how to allow the program once.

## Guide

[docs/guide](docs/guide/README.md) is for people who use it, also for those who never used a terminal.

## Build from source

It needs the Rust version in [rust-toolchain.toml](rust-toolchain.toml), which `rustup` installs by itself, a C++ compiler, and Qt 6 with its
private headers; the packages use Qt 6.12. On Fedora 45, as in [the checks](.github/workflows/ci.yml):

```bash
sudo dnf install qt6-qtbase-devel qt6-qtbase-private-devel qt6-qtdeclarative-devel qt6-qtshadertools-devel \
  qt6-qtsvg libxkbcommon-devel gcc-c++ rustup git
rustup-init
cargo build --release --locked -p asya-terminal
```

Built like this on Linux, the drop-down window opens as a normal window on Wayland: for its place at the edge the packages add KDE's
`layer-shell-qt`. On Windows and macOS `packaging/qt.sh <folder>` fetches the Qt that the packages use. The packages themselves are made by
`packaging/<linux|flatpak|windows|macos>/build.sh <folder>`, described in [packaging/README.md](packaging/README.md).

How it is made: [architecture](docs/ARCHITECTURE.md), [the terminal core](docs/CORE.md), [sessions](docs/SESSIONS.md),
[what each system needs](docs/PLATFORM.md), [design](docs/DESIGN.md).

## Contribute

Faults and ideas are welcome as [issues](https://github.com/dogusp/asya-terminal/issues). What to write, and what to leave out because everybody can
read it: [Report a fault](docs/guide/problems.md#report-a-fault).

**A pull request starts no tests.** The maintainer reads it first, and runs them after taking it. Everything in the repository is in English, and a
change in behaviour comes with its test.

## Licence

[GPL-3.0-or-later](LICENSE). The fonts and libraries inside have their own licences, which every package brings along.
