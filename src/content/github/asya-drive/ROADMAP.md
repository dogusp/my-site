| M0 | **Skeleton** (done 2026-12-15) | Cargo workspace builds; `asya-drived` owns its D-Bus name and is started by D-Bus activation or by hand; `asya-drive` opens a Qt Quick window through `cxx-qt` and shows the daemon's version over D-Bus; CI runs fmt, clippy and tests |
| M1 | **Sign-in** | add and remove OneDrive accounts (personal, work, school); refresh token in the Secret Service; quota shown; the window is a single instance (it owns `io.github.dogusp.AsyaDrive`) and remembers its size and maximised state (DESIGN §4.1); the window and CLI check who owns the daemon's name before sending anything (ARCHITECTURE §4) |
| M2 | **Folder tree** (built 2026-12-22, waiting for live tests) | the account's remote folders read from Graph, kept in the state database and served over the daemon's D-Bus interface as the tree selective sync will use; `asya-drive-cli folders` prints it; QuickXorHash implemented and tested; live tests against the test accounts passed. No file browser in the app: browsing files is the file manager's job |
| M3 | **Download sync** | one-way: the remote tree mirrored into a local folder, with the state database, atomic writes and resume after a restart |
| M4 | **Two-way sync** | local changes watched (inotify, with scans behind it) and uploaded (upload sessions for large files); renames and moves on both sides; deletes to recycle bin and trash; conflicts keep both; the safety limits; names Linux allows and OneDrive does not reported |
| M5 | **Selective sync** | choose which folders come down; unchecking one removes the local copy (to the trash) and stops syncing it |
| M6 | **Background** | the daemon starts with the session (systemd user unit, Background portal), the tray icon where the desktop has one, pause and resume, notifications when needed, metered network and sleep handled; the CLI with device code sign-in for sessions without a desktop; "Save diagnostics" |
| R1 | **Release 0.1** | Flatpak on Flathub, .rpm and .deb; a guide to what is and is not safe yet |
**M0, done 2026-12-15.**
**M1, in progress; waiting for live tests.**
**M2, built, waiting for live tests.**
**M3, begun: downloads**
**M4, begun: the provider's writing side**
**M4, a job of its own: a SharePoint token for uploads, before 1 April 2027**
**M3, begun: the user's files**
**M3, begun: the engine**