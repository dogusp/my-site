# Asya Files

A file manager for Linux, Windows and macOS, written in Rust with a Qt Quick interface.

**Status: planning.** There is no program to run yet. The plan is in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/ROADMAP.md](docs/ROADMAP.md), the look in
[docs/DESIGN.md](docs/DESIGN.md).

What it is meant to do:

- show two folders side by side, and do everything from the keyboard;
- copy and move files so that an interruption never costs one, with a queue, questions that do not stop the rest,
  and undo;
- find files by name and by what is inside them, and show them without opening them;
- open servers (SFTP, SMB) and archives like folders, and show what git knows about each file;
- rename many files at once, compare two folders, show what fills a disk.

Free software under the [GPL-3.0-or-later](LICENSE). No telemetry, no account, no server.
