## [1.0.0] - 2026-12-31

The first release.

### Added

- Sign in to OneDrive, personal, work or school, through your browser; the sign-in is kept in your
  desktop's keyring and nowhere else.
- A folder on this computer that is kept in step with your OneDrive, both ways: what you add, change,
  move or delete on one side is done on the other too. When a file was changed in both places, both
  versions are kept; what was replaced or deleted goes to the trash here and to the recycle bin on
  OneDrive; when very much would be deleted at once, Asya Drive stops and asks.
- Google Drive, with a client you make at Google yourself: Asya Drive leads you through it. A folder is kept in
  step with My Drive as with OneDrive. Google's own documents have no file, so the folder holds a link to
  each, which you can move and rename; when you delete one, Asya Drive asks before the document goes to the
  trash there. `asya-drive-cli documents` shows and answers that without a desktop.
- Choose which folders of the drive are kept on this computer, also later on. A folder you leave out goes to
  the trash here and stays on the drive; what you changed or added in it is uploaded first, and files the
  drive doesn't take stay. `asya-drive-cli choose` shows what a choice does before it asks.
- Files that take almost no space until you open them, on Linux, Windows and macOS: every file is in the folder and downloads when a program opens
  it. Choose what is always kept on this computer, and free the space of what is safely on the drive. When a file can't be
  opened, a notification says why. Before you remove Asya Drive, `asya-drive-cli before-removal` makes such a folder an
  ordinary one again.
- When a file changed in two places, look at both versions and keep one or both. The one you don't keep goes
  to the trash, and nothing happens to a version that changed after you looked.
  `asya-drive-cli conflicts` does the same without a desktop.
- A background service that starts when it is needed and goes on where it stopped, and a window that
  shows its state.
- `asya-drive-cli`, a command line that works without a desktop: `accounts` and `folders` show the
  accounts and the folders on their drives, `setup` chooses the folder an account is synced with,
  `status` and `issues` show how syncing goes and which files don't sync, `pause` and `resume` stop
  and continue it. When syncing stopped for a decision, `review`, `locate` and `use-new-drive` show what
  it is about and take the answer; a script has to name what it agrees to, and with
  `--as ADDRESS` whose account it means. `settings` shows and changes the settings, `quit` stops Asya Drive.
  `add` and `sign-in` add an account and sign it in again, also on a machine without a browser: open the
  address on another device and paste the one it ends at, or for OneDrive ask for a code with `--device-code`.
- Asya Drive starts at login, shows an icon in the tray where the desktop has one, and tells you with a
  notification when something needs you. On a metered network files over 10 MB wait, unless you say
  otherwise. Each of these can be turned off, and none is needed: it works without a desktop too.
- `asya-drive-cli new-version` asks GitHub whether there is a newer version and says how to install it. Asya
  Drive never asks by itself, and downloads nothing.
- An installer for Windows, which needs no administrator, and a disk image for macOS, for Apple silicon and Intel. Both
  can go over an older version, and removing them leaves your files where they are. They have no paid certificate, so
  Windows and macOS warn once for each version you download; the guide shows what to do.
- Packages for Fedora, openSUSE, Debian and Ubuntu.

[Unreleased]: https://github.com/dogusp/asya-drive/commits/main
