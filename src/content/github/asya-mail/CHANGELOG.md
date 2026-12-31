## [1.3.0] - 2026-12-31

**Remove the version you have first, then add your accounts again.** Up to 1.2.2 Asya Mail was still called `my-mail` inside. Now its program, its folders and
its sign-ins are called `asya-mail` too, and nothing is taken over from the old ones. On Windows the old version would stay beside the new one. The
[guide](https://github.com/dogusp/asya-mail/blob/main/docs/GUIDE.md#coming-from-122-or-older) says how, step by step. Your mail comes back from the server.

**Before you use it:** Asya Mail is written on Linux. It was used with real accounts at Microsoft 365 and Gmail on Linux and on a Mac; on Windows it was
tried by hand without a real one. The packages of this version were installed, started and removed on all three before they went out. Windows and macOS warn
before the first start, as the packages are not signed: the [guide](https://github.com/dogusp/asya-mail/blob/main/docs/GUIDE.md#installing) says how to
allow Asya Mail once.

### Changed

- The name `my-mail` is gone everywhere: the program's file, its folders, the entries in your keyring, the desktop entry and the Flatpak
  (`io.github.dogusp.asya-mail`).
- The entries in your keyring don't show the address of the account any more.
- **macOS:** the window's three buttons stand on one line with the folder button.

### Fixed

- Asya Mail was killed while it saved a draft at a mail server, and another device changed that draft and sent it: the mail could go a second time from
  here. The same could happen at Gmail with a draft that was sent from your phone as it was,
  and when the connection came and went within the seconds before sending. You are asked now, or told that it is sent.
- Mail from one of your own accounts to another is told of. Only what an account sends to itself stays quiet.
- You renamed one event of a series and the connection broke off; meanwhile somebody else renamed the whole series. What you had changed in another event
  of it could then be written over theirs without asking you.
- An event of a series that was called off came back when the series was moved by an hour and back again, if it lay in the night the clocks go forward.
- Holidays in Microsoft's holiday calendars were drawn over two days where your clock is not on UTC.
- Pictures in a signature that are wider than the window were cut while you write. They are shown smaller, and are sent as they were.
- The bottom line of a small table in a message was cut, and on a slow computer the end of a message could be missing.
- **macOS:** quitting Asya Mail from a script or another program was answered with "cancelled", though it quit.
- **Windows:** at 125 % screen readers were told that Close reaches two pixels past the edge of the screen.

### Security

- A calendar or contact file made for it could keep Asya Mail busy for ever, and so could an endless label in a file of Google Takeout.
- A file with a great many certificates for one address could take all memory. It is refused.

## [1.2.2] - 2026-12-30

A small version with a security update for Linux. If you use Asya Mail on Linux, install it. (1.2.1 was not published; what it had is in this one.)

**Before you use it:** Asya Mail is written and tested on Linux, and was used there with real accounts at Microsoft 365 and Gmail. The Windows package was
installed and tried by hand. On a Mac it was used for the first time, with a real account at Microsoft 365 on macOS 27. Windows and macOS warn before
the first start, as the packages are not signed: the [guide](https://github.com/dogusp/asya-mail/blob/main/docs/GUIDE.md#installing) says how to allow Asya
Mail once.

### Fixed

- **macOS:** with the theme "System", Asya Mail stayed light on a Mac that is set to dark. It is dark too now.
- **macOS:** beside "Send" and in the forms of events and contacts stood "Ctrl Enter" and "Ctrl S". A Mac shows ⌘↩ and ⌘S now, which are the keys that work.
- An account whose servers were changed twice in a row showed a problem for a moment, though there was none.

### Security

- **Linux:** another program on your desktop could cut Asya Mail off from your keyring and from notifications with one message, until the next start, or
  make it use a lot of memory (RUSTSEC-2026-0740, in the library `zbus`). It can't any more. Your mail and passwords were not open to anybody by it.

