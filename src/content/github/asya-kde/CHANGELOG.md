## [3.0.1] - 2026-12-31

### Fixed

- The clock could turn into Arabic-looking signs after another program that brings its own Ubuntu Sans
  was updated or removed: the shell had that copy open. The desktop now uses only the theme's own copy,
  so other programs' fonts can come and go. `./install.sh --doctor` checks it.

## [3.0.0] - 2026-12-28

### Changed

- The theme is called **Asya KDE** (it was my-kde): the global themes in System Settings, every file,
  widget and setting, and the repository, github.com/dogusp/asya-kde (the old address leads there). The
  first `./install.sh` moves an install made under the old name: panels, widgets, the chosen variant and
  accent and the settings `--uninstall` puts back are kept, and the old files are removed. A themed login
  screen moves with `./install.sh --system`. Open JetBrains IDEs and VS Code take the renamed theme when
  they are started again.

### Fixed

- A second `./install.sh` in a row no longer writes the GTK and application files again.

