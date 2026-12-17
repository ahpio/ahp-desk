//! The desk's own pages: the host list, About and Updates.
//!
//! A built desk serves them from its own URI scheme, `ahpio://`, so their
//! origin names the desk: `ahpio://localhost/`, or `http://ahpio.localhost/`
//! on Windows and Android. ahpd admits that origin by name, where Tauri's own
//! `tauri://localhost` is every Tauri app's (decision
//! `the-desks-own-pages-are-served-from-ahpio`).
//!
//! `tauri dev` loads the pages from the shell's dev server instead, at its own
//! origin, which a local ahpd admits only when started with `--origin`.

use tauri::http::{header, Request, Response, StatusCode};
use tauri::{Runtime, UriSchemeContext, Url, WebviewUrl};

use crate::ui_source;

/// The scheme the desk's own pages are served from.
pub const SCHEME: &str = "ahpio";

/// The address of one of the desk's pages, such as `/` or `index.html#about`.
pub fn page(path: &str) -> WebviewUrl {
    if cfg!(dev) {
        return WebviewUrl::App(path.into());
    }
    WebviewUrl::CustomProtocol(address(path))
}

/// `path` under the scheme's root. WebView2 and Android serve a custom scheme
/// as `http://<scheme>.localhost`.
fn address(path: &str) -> Url {
    let root = if cfg!(any(windows, target_os = "android")) {
        format!("http://{SCHEME}.localhost/")
    } else {
        format!("{SCHEME}://localhost/")
    };
    Url::parse(&root)
        .and_then(|root| root.join(path))
        .expect("a page path the desk names joins its root")
}

/// Answers one request of the scheme from the pages built into the desk.
/// Under `tauri dev` nothing is built in, so every request is not found.
pub fn handle<R: Runtime>(
    ctx: UriSchemeContext<'_, R>,
    request: Request<Vec<u8>>,
) -> Response<Vec<u8>> {
    if cfg!(dev) {
        return ui_source::answer(StatusCode::NOT_FOUND, "text/plain", b"Not found".to_vec());
    }
    let Some(asset) = ctx
        .app_handle()
        .asset_resolver()
        .get(request.uri().path().to_string())
    else {
        return ui_source::answer(StatusCode::NOT_FOUND, "text/plain", b"Not found".to_vec());
    };
    let mut response = ui_source::answer(StatusCode::OK, &asset.mime_type, asset.bytes);
    if let Some(csp) = asset.csp_header {
        if let Ok(value) = header::HeaderValue::from_str(&csp) {
            response
                .headers_mut()
                .insert(header::CONTENT_SECURITY_POLICY, value);
        }
    }
    response
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn desk_pages_live_under_the_ahpio_origin() {
        let root = address("/");
        if cfg!(windows) {
            assert_eq!(root.as_str(), "http://ahpio.localhost/");
            assert_eq!(
                root.origin().ascii_serialization(),
                "http://ahpio.localhost"
            );
        } else {
            assert_eq!(root.as_str(), "ahpio://localhost/");
        }
    }

    #[test]
    fn desk_pages_keep_a_side_windows_view() {
        let about = address("index.html#about");
        assert_eq!(about.path(), "/index.html");
        assert_eq!(about.fragment(), Some("about"));
    }
}
