# Asya Terminal

A terminal emulator for Linux, Windows and macOS, written in Rust with a Qt Quick interface.

**Status: planning.** There is no program to run yet. The plan is in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/ROADMAP.md](docs/ROADMAP.md), the look in
[docs/DESIGN.md](docs/DESIGN.md).

What it is meant to do:

- keep shells and running commands alive when the window closes or crashes, without tmux;
- know where each command starts and ends, how long it took and how it finished;
- emulate a terminal with a core of its own, tested against xterm's behaviour;
- treat everything a program prints as untrusted.

Free software under the [GPL-3.0-or-later](LICENSE). No telemetry, no account, no server.
