- [ ] M0, when the owner says to start
- **M0 Measurements.** Key-to-screen latency of Qt Quick with our own item, next to the terminals people
  use, on one machine with one method; targets are set from those numbers. ConPTY's effect on output;
  hosts outliving the window on all three systems; one host or many; font stack; character widths.
  *Done when* every "M0" in ARCHITECTURE is a decision with its evidence.
- **M1 Skeleton.** Workspace, CI on three systems, window, host, versioned protocol. *Done when* a shell
  opens on each system and survives killing the window.
- **M2 Core.** Parser, grid, scrollback, modes, replies; esctest2, vttest, fuzzing, differential tests.
  *Done when* it passes more of esctest2 than any core measured, and every remaining failure is explained.
- **M3 Everyday terminal.** Renderer, input methods, selection, clipboard, paste check, tabs, splits,
  find, themes, settings. *Done when* the owner uses it for daily work.
  *Also done when* command-line agents (Claude Code, Codex) run without flicker, take Shift+Enter and
  multi-line paste, and long output stays quick to scroll.
- **M4 Commands and sessions.** Shell integrations, the ledger, palette, keeping and
  reopening sessions, notices, output actions, scroll bar marks, picking by letter, workspaces.
  An agent keeps working with the window closed, and a notice comes when it ends or waits for an answer.
  *To settle first:* how folding works on rows still on the live screen, without changing the grid.
- **M5 Graphics and the rest.** Kitty graphics, ligatures, drop-down terminal, hiding secrets,
  history search.
- **M6 Finish.** Accessibility, performance, packages, guide, the owner's test, then one release.