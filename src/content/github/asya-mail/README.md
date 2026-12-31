<div align="center">

<img src="packaging/flatpak/io.github.dogusp.asya-mail.svg" width="112" alt="">

# Asya Mail

**Your mail, calendar and contacts, on your own computer.**

A fast, native mail client for Linux, Windows and macOS. Written in Rust, drawn with Qt Quick, free and open source for good.

[**Download**](https://github.com/dogusp/asya-mail/releases/latest) ·
[User guide](docs/GUIDE.md) ·
[What's new](CHANGELOG.md) ·
[Report a problem](https://github.com/dogusp/asya-mail/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/main-window-dark.png">
  <img src="docs/pictures/main-window-light.png" alt="The main window: folders on the left, the list of messages in the middle, the open message on the right">
</picture>

</div>

## Why Asya Mail

- **All your accounts in one window.** Microsoft 365 and Outlook.com, Gmail and Google Workspace, Yahoo, iCloud, Fastmail, and any server
  with IMAP and SMTP.
- **Nobody in between.** Asya Mail talks to your mail provider directly. There is no account with us, no server of ours, no telemetry and no ads.
- **You take things back instead of confirming them.** Archive, delete, move, even send: `Ctrl+Z` undoes it. Deleting for good is the
  one thing that can't be undone, and it asks first.
- **Made for the keyboard, and for the mouse.** Everything has a key, and `Ctrl+K` finds every command.
- **Safe with what strangers send.** Scripts in a message never run, and pictures from the web load only when you ask.
- **The same everywhere.** GNOME, KDE Plasma, Xfce, Windows and macOS show the same program, light or dark.

## Have a look

|  |  |
| --- | --- |
| ![The calendar's work week, with three calendars in their own colours](docs/pictures/calendar-work-week-light.png) | ![The month](docs/pictures/calendar-month-dark.png) |
| **Calendar.** Day, work week, week, month and agenda. Meetings, series, reminders, and invitations answered from the message. | **Light and dark.** It follows your system, or you choose. Messages with colours of their own are darkened too. |
| ![A list of contacts and one of them opened](docs/pictures/contacts-dark.png) | ![The command palette, with the word "arch" typed](docs/pictures/command-palette-light.png) |
| **Contacts.** One list for all accounts, with groups and favourites. Somebody who is in two accounts is one row. | **Every command, one key away.** Type a few letters of what you want to do. |
| ![An answer being written above the message it answers](docs/pictures/answer-light.png) | ![The first start: an address, or one of six kinds of account](docs/pictures/first-start-dark.png) |
| **Writing.** An answer opens above the message. Drafts save themselves, and you have ten seconds to take a mail back. | **Setting up.** Type your address, and Asya Mail finds out the rest. |

The people and messages in these pictures are made up.

## What it does

| | |
| --- | --- |
| **Mail** | Folders, conversations, search, flags, categories and labels, snooze, signatures, attachments, an Outbox, automatic replies. What was fetched can be read offline. |
| **Calendar** | Events and meetings with people, who is free, colleagues' calendars, series, reminders (Microsoft, Google, CalDAV). |
| **Contacts** | Groups, favourites, your company's directory (Microsoft, Google, CardDAV). |
| **Signed and encrypted mail** | OpenPGP and S/MIME, with one switch. |
| **Rules** | At the server where it has them, otherwise on this computer. |
| **Import and export** | Outlook's `.pst`, `.mbox`, `.eml`, `.ics` and `.vcf`. |

Not every account can do everything: [what works with which account](docs/GUIDE.md#what-works-with-which-account).

## Installing

Take the package for your system from the [release page](https://github.com/dogusp/asya-mail/releases/latest):

| Your computer | Package |
| --- | --- |
| Debian 12 or 13, Ubuntu 24.04 or 26.04 | `.deb` |
| Fedora 45 or later | `.rpm` |
| Any other Linux, or for the strictest sandbox | `.flatpak` |
| Linux, without installing anything | `.AppImage` |
| Windows 11, or Windows 10 from version 1809 | `.exe` |
| macOS 14.4 or later, Apple silicon or Intel | `.dmg` |

The packages for Windows and macOS are not signed, as that costs money every year, so both systems warn before the first start. The
[guide](docs/GUIDE.md#installing) shows how to allow Asya Mail once. Every release has checksums, and GitHub's proof that the packages were built
from this source.

> **Asya Mail is new.** Its first release, 1.0.0, was still called my-mail. It is developed on Linux and was used there with real accounts at Microsoft 365 and Gmail. On Windows the
> package was installed and tried by hand. **On macOS it was only built and tried by GitHub's machines: nobody has used it on a Mac yet.** The other
> providers were tested against stand-ins and real server programs, not against accounts of theirs. Keep your provider's own web page at hand for mail
> that matters, and please [say what goes wrong](https://github.com/dogusp/asya-mail/issues).

## Privacy

- **Your sign-in stays with your system**, in its own credential store: Secret Service on Linux, Credential Manager on Windows, Keychain on
  macOS. It is never in our files or logs.
- **Asya Mail calls nobody by itself** but your providers. It looks for a new version only when you press the button. The guide has the
  [whole list](docs/GUIDE.md#privacy).
- **Free for good.** No paid version, no paid features.

## Documentation

| For | Read |
| --- | --- |
| Using Asya Mail | [User guide](docs/GUIDE.md) |
| What changed, and what is to come | [Changelog](CHANGELOG.md), [roadmap](docs/ROADMAP.md) |
| How it is built inside | [Architecture](docs/ARCHITECTURE.md) |
| How it looks and behaves, and why | [Design](docs/DESIGN.md) |
| Building, testing and packaging | [Development](docs/DEVELOPMENT.md) |

## Building it

You need Rust (from [rustup](https://rustup.rs)), Qt 6.12 or newer with Qt WebEngine, and a C++ compiler. On Fedora 45 or newer:

```bash
sudo dnf install qt6-qtbase-devel qt6-qtdeclarative-devel qt6-qtsvg qt6-qtwebengine-devel gcc-c++
git clone https://github.com/dogusp/asya-mail.git
cd asya-mail
cargo run --release -p asya-mail
```

Signing in needs a running keyring (GNOME Keyring, KWallet, or KeePassXC with Secret Service on).
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) has the rest: the tests, the packages for every system, and what they need.

**Inside:** a Rust core (accounts, sync, storage, search) · Qt 6 Qt Quick with controls of our own · `cxx-qt` between the two · SQLite with
full-text search · Qt WebEngine, sandboxed, for formatted messages.

## Licence

[GPL-3.0-or-later](LICENSE).
