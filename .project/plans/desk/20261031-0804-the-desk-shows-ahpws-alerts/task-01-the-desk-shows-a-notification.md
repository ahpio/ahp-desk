---
title: The desk shows a notification for ahpw
status: todo
depends: []
layer: "shell embedder"
refs:
  - "[code://packages/ahpw-embedder/src/embedder.ts#L39-L100](../../../../packages/ahpw-embedder/src/embedder.ts#L39-L100) - `createEmbedder`"
  - "[code://src-tauri/build.rs#L72-L121](../../../../src-tauri/build.rs#L72-L121) - the declared commands"
  - "[code://src-tauri/src/lib.rs#L32-L51](../../../../src-tauri/src/lib.rs#L32-L51) - the plugins"
  - https://v2.tauri.app/plugin/notification/ - setup and `NotificationExt`
---

## Objective

The embedder gives ahpw `notifications.show`.
The desk shows each call as a system notification.

## Files

- `UPDATE: src-tauri/Cargo.toml:20-34` - add `tauri-plugin-notification = "2"`.
- `UPDATE: src-tauri/src/lib.rs:32-51` - load `tauri_plugin_notification::init()`.
- `CREATE: src-tauri/src/notify.rs` - `show_notification(app, title, body)`, over `NotificationExt`.
- `UPDATE: src-tauri/src/lib.rs:1-14` - add `mod notify`.
- `UPDATE: src-tauri/src/lib.rs:126-172` - add `notify::show_notification` to the handler.
- `UPDATE: src-tauri/build.rs:72-121` - declare `show_notification`.
- `UPDATE: src-tauri/capabilities/ui.json` - add `allow-show-notification`.
- `UPDATE: packages/ahpw-embedder/package.json:17` - move `@ahpd/web` to the release with `notifications`.
- `UPDATE: packages/ahpw-embedder/src/embedder.ts:39-100` - add `notifications: { show }`, which calls `show_notification`.
- `UPDATE: packages/ahpw-embedder/src/embedder.test.ts` - `show` calls the command with the title and the body.

## Steps

1. Add the crate, and load the plugin after the updater.
2. In `show_notification`, set the title, and set the body when the call has one.
3. Return the plugin's error as a string, as the desk's other commands do.
4. Declare the command in `build.rs`, and register it in the handler.
5. Grant `allow-show-notification` in `ui.json` only.
6. Move `@ahpd/web` to the ahpw release that has `notifications`.
7. Add `notifications.show` to the embedder, with `invoke('show_notification', { title, body })`.
8. Add a test that `show` calls `show_notification` with the title and the body.

## Validation

- `cargo build` in `src-tauri` and the embedder tests pass.
- By hand on Linux: a waiting session in a background app window shows a notification.
- By hand on Windows, with an installed build: the same.
