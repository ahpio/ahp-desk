---
title: The desk shows ahpw's alerts
domain: desk
status: draft
priority: medium
created: 2026-10-31
revalidated: 2026-10-31
requires: []
changes: []
creates: []
refs:
  - git://e5498ac - the commit of ahp-desk this plan was checked at
  - file:///github/ahpw/.project/plans/shell/20261031-0804-a-browser-gets-a-push/plan.md - the ahpw plan whose task 04 adds `notifications` to the embed contract
  - "[code://packages/ahpw-embedder/src/embedder.ts#L39-L100](../../../../packages/ahpw-embedder/src/embedder.ts#L39-L100) - `createEmbedder`, each member over a desk command"
  - "[code://packages/ahpw-embedder/package.json#L17](../../../../packages/ahpw-embedder/package.json#L17) - `@ahpd/web` 0.8.0, where the embed types come from"
  - "[code://src-tauri/build.rs#L72-L121](../../../../src-tauri/build.rs#L72-L121) - the declared commands, each one a permission"
  - "[code://src-tauri/src/lib.rs#L32-L51](../../../../src-tauri/src/lib.rs#L32-L51) - the plugins the desk loads"
  - "[code://src-tauri/src/lib.rs#L126-L172](../../../../src-tauri/src/lib.rs#L126-L172) - the command handler"
  - "[code://src-tauri/capabilities/ui.json](../../../../src-tauri/capabilities/ui.json) - what an app window may call"
  - "[code://src-tauri/Cargo.toml#L20-L34](../../../../src-tauri/Cargo.toml#L20-L34) - the Tauri plugins in the build"
  - https://v2.tauri.app/plugin/notification/ - `tauri-plugin-notification`: setup, `NotificationExt`, and Windows shows it only for an installed app
  - https://github.com/MicrosoftEdge/WebView2Feedback/issues/308 - the Push API fails in WebView2, so the desk gets no Web Push
---

## Goal

ahpw in a desk window hands its alerts to the desk, and the desk shows each one as a system notification.
A person at the desk hears a waiting session while the window is in the background, as a browser tab does.

## Reconnaissance

The files read and the patterns to reuse are the `refs` in the frontmatter, each with its note.

### Searches performed

- `rg -n "plugin\(" src-tauri/src/lib.rs` - opener, dialog, single-instance, autostart and updater; no notification plugin.
- `rg -n "invoke\(" packages/ahpw-embedder/src/embedder.ts` - each embedder member calls one desk command.

### Runtime path

```
ahpw alert -> embedder channel -> embedder.notifications.show -> invoke show_notification -> notify.rs -> tauri-plugin-notification -> the system
```

### Gaps

- The desk has no notification plugin and no command that shows one.
- The embedder has no `notifications` member, and `@ahpd/web` 0.8.0 has no type for one.

## Answers

| What | Source | Task |
| --- | --- | --- |
| The desk shows ahpw's alerts natively, and gets no Web Push | Softov, 2026-10-31, chose "Desk shows them natively (Recommended)" | 01 |
| The desk shows a notification with `tauri-plugin-notification`, from a desk command `show_notification` | (defaulted: each embedder member calls one desk command, and the plugin is Tauri's own) | 01 |
| The command takes `title` and an optional `body`; the `tag` is not used | (defaulted: Not checked that the plugin replaces a notification by tag on desktop) | 01 |
| Only an app window may call `show_notification` | (defaulted: [`code://src-tauri/capabilities/ui.json`](../../../../src-tauri/capabilities/ui.json) lists what an app window may call) | 01 |

## Proposed architecture

- **Data flow** - the embedder sends `{ title, body? }` to `show_notification`, and the desk hands it to the plugin.
- **Layer responsibilities** - `packages/ahpw-embedder`: the `notifications` member · `src-tauri/src/notify.rs`: the command · `ui.json`: the permission.
- **Source-of-truth files** - [`code://packages/ahpw-embedder/src/embedder.ts`](../../../../packages/ahpw-embedder/src/embedder.ts)

## Tasks

| Task | Status | Depends on |
| --- | --- | --- |
| [01 - The desk shows a notification for ahpw](task-01-the-desk-shows-a-notification.md) | todo | - |

## Risks and tradeoffs

- On Windows, a notification shows only in an installed desk; a dev build shows PowerShell's name and icon.
- The desk shows nothing while it is closed, because it has no Web Push.

## Resume state

- **Done so far:** drafted 2026-10-31.
- **Next action:** Softov reviews the plan. Build after ahpw publishes a release with the ahpw plan's task 04.
- **Open questions:** none.
- **Watch out for:**
  - Not checked: what a click on a desktop notification does with this plugin; the plan asks nothing of it.
  - Not checked: whether the plugin asks the system for a permission on Linux or macOS before the first notification.

## Final verification checklist

- [ ] With an app window in the background, a waiting session shows a system notification on Linux and on an installed Windows desk.
- [ ] The host list window cannot call `show_notification`.
- [ ] `cargo build`, the embedder tests and `pnpm typecheck` pass.
