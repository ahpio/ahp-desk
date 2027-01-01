---
title: The desk finds a local ahpd that its PATH misses, and starts its own on a free port - implemented
date: 2026-12-31
refs:
  - git://897ff61
  - "[code://src-tauri/src/local_ahpd.rs](../../../../src-tauri/src/local_ahpd.rs)"
  - "[code://packages/shell/src/hosts/LocalForm.tsx](../../../../packages/shell/src/hosts/LocalForm.tsx)"
---

On Linux and macOS, Add host's This computer finds an ahpd that the desk's `PATH` misses: a running one through its record, and a stopped one through npm's prefix.
An ahpd found with no `node` on `PATH` runs on the desk's bundled Node.
When no ahpd is found and 9187 is taken, the desk installs its own and starts it on the first free port.

## What was built

- [`code://src-tauri/src/local_ahpd.rs`](../../../../src-tauri/src/local_ahpd.rs) - `OffPath`, `running_ahpd`, `npm_prefix_ahpd`, `with_a_node`, `local_free_port`, and `--port` on start.
- [`code://src-tauri/src/hosts.rs`](../../../../src-tauri/src/hosts.rs) - `HostStore::local` answers the host's port.
- [`code://packages/shell/src/hosts/LocalForm.tsx`](../../../../packages/shell/src/hosts/LocalForm.tsx) - the words for the two new origins, the port the host is saved on, and the port note.

## Verified

- `pnpm typecheck`, the frontend's 72 tests, the Rust 161 and `cargo clippy --all-targets -- -D warnings` on Windows; the Rust tests and clippy on Debian 13 too.
- By hand on Debian 13, the cases in [task 04](task-04-by-hand-on-debian.md).

## Departures from the plan

- The bundled Node for an ahpd with no `node` on `PATH` was added in task 04, after the by-hand check found that the desk could not use such an ahpd.

## Left for later

- macOS is not checked by hand.
- ahpd 0.13.0's own `plugin install` picks 0.14.0 backends, which 0.13.0 cannot load, so adding a backend to it fails at the start; the fault is ahpd's.
