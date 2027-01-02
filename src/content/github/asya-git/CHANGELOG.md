## [1.0.1] - 2027-01-02

### Changed

- The current repository in the toolbar is always as wide as the sidebar below it, and one line makes both wider. Worktree, branch and fetch keep their widths.
- The list of repositories opens exactly over the sidebar, down to the foot of the window, and no longer floats.

### Fixed

- The repositories of an organization at GitHub were missing without a word when the organization had not allowed Asya for Git yet. The dialogs for cloning and publishing say so now and lead to
  the page where it is allowed.

## [1.0.0] - 2027-01-02

### Added

The first version, for Linux, Windows and macOS.

- **Changes and commits:** whole files, parts of them or single lines; co-authors, a changed last commit, and stashed changes.
- **Branches:** create, rename, delete, switch with or without your changes, compare; merge, squash and merge, and rebase, each with a look at what would happen.
- **History:** reorder, squash, reword, cherry-pick, revert, tags, and the diff of several commits together.
- **Worktrees:** several branches open side by side, always in sight in the toolbar.
- **Conflicts:** choose a side for a file, or solve it in your editor; either can be taken back while the merge waits.
- **Diffs:** one column or side by side, with colours for the language, search, and pictures before and after.
- **GitHub:** sign in with the browser, clone, publish, pull requests and their checks. Every other Git remote works the way it does in your terminal.
- **Nothing gets lost:** discarded files go to the trash, and "Bring something back" shows the last operations and what was kept of them.
- **Your own Git setup** is used: hooks, signing, LFS, SSH keys and credential helpers.
- **From anywhere:** drop a folder on the window, or type `asya-for-git <folder>` in a terminal.
- Light and dark, and all of it by keyboard.
- Packages: Flatpak, AppImage, `.deb`, `.rpm`, Windows installer, macOS disk image.

### Good to know

- Signing in to GitLab and Bitbucket comes with a later version. Until then their repositories work with the SSH keys or the credential helper you have.
- GitHub Enterprise Server is built in, but was not tried at a real server yet.
- On a Mac without a paid certificate, macOS asks for the password of your Mac after an update, before the new version may use the saved sign-in. "Always Allow" ends it until the next update.
- It was tried on Fedora with KDE, on Windows Server 2025 and on macOS 27. Names and order were checked for screen readers, but none was listened to yet.
