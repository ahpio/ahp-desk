---
title: A browser for ahpw's Browser view
created: 2026-10-30
refs:
  - git://96235cb - the commit of this repository the facts were checked at
  - "[code://packages/ahpw-embedder/src/embedder.ts](../../packages/ahpw-embedder/src/embedder.ts) - `createEmbedder`, which gives ahpw its `Embedder` today"
  - "[code://packages/ahpw-embedder/package.json#L17](../../packages/ahpw-embedder/package.json#L17) - `@ahpd/web` is pinned at 0.8.0, before the `browser` member"
  - "[code://src-tauri/Cargo.toml#L20](../../src-tauri/Cargo.toml#L20) - `tauri` 2 with `tray-icon` only, no `unstable`"
  - https://docs.rs/tauri/2.12.3/tauri/window/struct.Window.html - `Window::add_child`, desktop only, behind the `unstable` feature
---

# A browser for ahpw's Browser view

ahpw has a Browser view in its right sidebar.
On the web the view shows an iframe, which many sites refuse, such as GitHub and Google.
Softov wants a full browser in ahp-desk (2026-10-28).
ahpw asks the embedder for that browser through an optional `browser` member of its embed contract.

## What others do

- VS Code's Simple Browser is an iframe in a webview, with the same limit on sites that refuse a frame.
- Tauri 2 draws a second webview in a window with `Window::add_child`, which the `unstable` feature gates.

## What ahp-desk has today

- `createEmbedder` gives ahpw hosts, a token, a window and a profile, and no browser.
- `@ahpd/web` is pinned at 0.8.0. That version has no `browser` member.
- Each app window is one `WebviewWindow`. The desk adds no child webview.
- `tauri` is built without the `unstable` feature.

## Who writes

- Only ahp-desk's `main` branch touches these files. No open branch changes `packages/ahpw-embedder/` or `src-tauri/Cargo.toml`.

## The change

ahpw's contract is on branch `shell/20261028-0951-a-browser-view` in ahpw, not yet merged or released. It adds this member to `Embedder`:

```ts
interface EmbedBounds { x: number; y: number; width: number; height: number }
interface EmbedNavigation { url: string; canGoBack: boolean; canGoForward: boolean }
interface EmbedBrowser {
  show(bounds: EmbedBounds): void;
  hide(): void;
  open(url: string): void;
  back(): void;
  forward(): void;
  reload(): void;
  onNavigated(handler: (navigation: EmbedNavigation) => void): Unsubscribe;
}
browser?: EmbedBrowser;
```

- `show` gets the view's box in CSS pixels from the top left of ahpw's page, again on each move or resize.
- `hide` comes when the view's tab is hidden or closed; the page stays loaded for the next `show`.
- `onNavigated` reports each page the browser reaches, a link or a redirect among them.
- The desk gives `browser` with a child webview over the app window, placed and sized from `show`.
- The desk takes the `@ahpd/web` release that holds the contract.

## Open points

- Whether the desk turns on Tauri's `unstable` feature for `add_child`, or draws the browser another way.
- The scale between CSS pixels and the window's logical pixels when ahpw's page is zoomed.
