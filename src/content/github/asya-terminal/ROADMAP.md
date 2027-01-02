| P0 | **Settle** every "to settle" of ARCHITECTURE | each is a decision with its source |
| P1 | **Base**: workspace, shared types, settings, licences, tokens with measured contrast | the other parts can be written against it |
| P2 | **Core**: parser, grid, scrollback, modes, replies, widths, reflow, selection, search | esctest2, vttest, fuzz and differential tests are written with it |
| P3 | **Sessions and systems**: pty, ConPTY, shells, closing, coming back; portals, notifications, title bars on three systems | the invariants of the `sessions` skill have their tests |
| P4 | **Drawing**: glyphs, atlas, GPU, damage, overlays, scales | image tests at 100, 150 and 200 % are written |
| P5 | **Everyday terminal**: input methods, selection, clipboard, paste check, tabs, splits, find, themes, every settings page, first start | every approved screen exists, with keyboard and names for screen readers |
| P6 | **Commands**: shell integrations, the ledger, sessions pane, palette, notices, output actions (copy, fold, compare), scroll bar marks, picking by letter, workspaces | folding never changes the grid a program sees |
| P7 | **Graphics and the rest**: kitty graphics, Sixel, ligatures, drop-down terminal, hiding secrets, history search | limits hold for hostile pictures |
| P8 | **Packages and guide**: six packages, their tests, guide, pictures with made-up data | every script the workflows call is there |