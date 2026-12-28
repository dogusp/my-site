## M0: decisions and measurements (done 2026-12-22)
## M1: skeleton (in progress, started 2026-12-22)
## M2: connections, vault, imports (core crates started 2026-12-22, in parallel with M1)
## M3: SSH terminal
## M4: SFTP and tunnels
## M5: RDP
## M6: VNC
## M7: finishing
- [ ] M2, with the item above (decided 2026-12-22, DESIGN "Move to and Copy to another
| M0 | Run the checklists marked "needs the owner" in `research/m0/toolkit/*/RESULTS.md` (keyboard grab, Orca, Chinese input) | they need a person at the desktop |
| M0 | Look at the desktop's accessibility bus with Claude: on 2026-12-22 it refused connections (`/run/user/1000/at-spi/bus_0`, three bus launchers running); the automated tests use a private bus instead | Orca needs the desktop's bus |
| M5 | Download the Windows Server 2025 evaluation ISO and accept its licence, then follow `research/m0/protocols/RESULTS.md` section 4.1 (libvirt is already installed on this machine) | Kerberos, AVC444, auto-reconnect, RD Gateway and real Windows behaviour |
| M3 | With a FIDO2 security key: make `ed25519-sk` and `ecdsa-sk` keys and let the SSH probe sign with them (each needs a touch) | FIDO keys through ssh-agent |