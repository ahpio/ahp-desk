---
title: The desk's own pages are served from ahpio
status: accepted
date: 2026-12-17
refs:
  - "[code://src-tauri/src/desk_pages.rs](../../src-tauri/src/desk_pages.rs) - the scheme, the page addresses and the handler"
  - "[code://src-tauri/src/lib.rs#L63](../../src-tauri/src/lib.rs#L63) - the scheme is registered"
  - "[code://src-tauri/src/lib.rs#L95](../../src-tauri/src/lib.rs#L95) - the host list loads from it"
  - "[code://src-tauri/src/side_windows.rs#L24](../../src-tauri/src/side_windows.rs#L24) - About and Updates load from it"
  - "[code://packages/shell/src/i18n.ts#L646](../../packages/shell/src/i18n.ts#L646) - the language pick, the one thing the pages keep in `localStorage`"
  - git://v0.17.0 - ahpd's tag whose socket refuses a page from an origin it does not list (`clientOrigins` in `packages/server/src/commands/run.ts`)
  - git://fix/desk-ahpio-origin - ahpd's branch that adds `ahpio://localhost` and `http://ahpio.localhost` to `clientOrigins`
---

## Context

The host list opens a WebSocket to each host to show its status and its running turns.
Its pages were the app's `frontendDist`, at Tauri's default origin: `tauri://localhost`, and `http://tauri.localhost` on Windows.
ahpd 0.17.0 refuses a WebSocket from a page whose `Origin` it does not list, with 403 `@gate/ws-foreign-origin`.
It lists the desk's ahpw windows, `ahpw://localhost` and `http://ahpw.localhost`, but not the host list, so the host list showed every host as unreachable.
Tauri's default origin is the same for every Tauri app on the machine, so listing it in ahpd would name no client.
ahpd's `--origin` takes only `http` and `https`, so a user could not admit `tauri://localhost` either.

## Decision

The desk's own pages, the host list, About and Updates, are served from the `ahpio` URI scheme: `ahpio://localhost/`, and `http://ahpio.localhost/` on Windows and Android.
The scheme serves the pages built into the desk, through Tauri's asset resolver, with its fallback to `index.html`.
Under `tauri dev` the pages still load from the shell's dev server, and the scheme answers not found.
ahpd lists `ahpio://localhost` and `http://ahpio.localhost` in `clientOrigins`, beside the ahpw origins.
Source: Softov, 2026-12-17, asked whether `tauri://localhost` should be ahpd's entry: "its not best ahpio://localhost? and http://ahpio.localhost?", then, asked `ahpio` or `ahp-desk`: "ahpio, do both changes".

## Consequences

ahpd's allow list names the desk, as it names VS Code and the ahpw windows.
A desk with these pages needs an ahpd that lists `ahpio`: the first desk release with it waits for that ahpd release.
The pages' storage moves with the origin, so a desk updated to this keeps no language pick and shows the system's language until one is picked again.
`tauri dev` keeps the dev server's origin, `http://127.0.0.1:5175`, which a local ahpd admits only when started with `--origin http://127.0.0.1:5175`.

## Options

- **ahpd lists `tauri://localhost` and `http://tauri.localhost`.** Lost: every Tauri app on the machine has that origin, so the entry names no client.
- **`ahp-desk://localhost`.** Lost: Softov chose `ahpio`.
- **The host list reaches hosts through Rust, with no `Origin`.** Lost: every status socket moves out of the page, a far larger change than the origin.
