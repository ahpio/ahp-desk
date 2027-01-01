---
title: The finding and the free port work by hand on the Debian test box
status: done
depends:
  - task-01-find-through-the-record-and-npms-prefix.md
  - task-02-add-host-names-the-new-origins.md
  - task-03-a-local-install-starts-on-a-free-port.md
layer: "by hand"
refs:
  - "[code://DEVELOPER.md](../../../../DEVELOPER.md) - the Linux toolchain and `pnpm tauri build --debug`"
---

## Objective

On the Debian test box, with a debug deb of this plan's branch, the three cases of the plan behave as its decisions say, and plan 13's last check passes.

## Files

- `UPDATE: src-tauri/src/local_ahpd.rs` - `with_a_node`, so an ahpd found with no `node` on `PATH` runs on the bundled one.
- `UPDATE: packages/shell/src/hosts/LocalForm.tsx` - the not-found line and the port note one under the other.

## Steps

1. Build the debug deb on the box (`pnpm tauri build --debug --bundles deb`) and install it.
2. With ahpd's install script's ahpd running from `~/.npm-global` and no desk data: This computer shows "ahpd <version>, running", offers no install, and saving it connects to that ahpd.
3. Stop that ahpd (`ahpd stop`) and check again: "ahpd <version>, in npm's global folder"; saving it starts it, and the row says the desk did not install it.
4. Plan 13's check: with that ahpd on 0.13.0, its row shows Update; running it updates it to the newest on npm.
5. Move `~/.config/ahpd` aside, stop every ahpd, hold 9187 with `python3 -m http.server 9187 --bind 127.0.0.1`, and add This computer: the form says ahpd will listen on 9188; the install starts it there; quit and start the desk, and it starts on 9188 again.
6. Put the box back: stop the test server, the desk's ahpd and the desk; restore the moved folders, the release deb and the global ahpd.

## Validation

- Each step's result written in this task's Resume, with the screenshots' paths.

## Resume

2026-12-31, on a Debian 13 test VM with debug debs of this branch.

- Step 2: "ahpd 0.13.0, running", no install offered; saving connected to the same process.
- Step 3: "ahpd 0.13.0, in npm's global folder"; saving started it and connected.
- Step 4, plan 13's check: the row showed "ahpd 0.18.0 available" and Update; the update moved ahpd and its backends to 0.18.0 and the desk reconnected.
  The row also said "Request "x-ahpd/update" timed out after 30000ms" while the update went on; plan 09 task 04 has the fix, in a change of its own.
- Step 5: the form said ahpd will listen on 9188; the install started there, and again on 9188 after a desk restart.
- Step 6: done.

Two faults were found and fixed here, and both checked again in a debug deb with a home folder of its own.

- With no `node` on the desk's `PATH`, the found ahpd could not run and Save and start stayed off.
  With `PATH=/usr/bin:/bin`, ahpd 0.18.0 in npm's folder is now found, gets Claude and cofold from the bundled npm, starts on the bundled Node and connects.
- The not-found line and the port note stood side by side in two narrow columns; they now stand one under the other.
