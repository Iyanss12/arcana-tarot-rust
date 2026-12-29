use std::net::TcpStream;

use crate::assets;
use crate::server::http::{write_bytes_response, write_response, HttpRequest};
use crate::storage::TarotStore;

const JSON_TYPE: &str = "application/json; charset=utf-8";

pub fn dispatch(stream: &mut TcpStream, req: &HttpRequest, store: &TarotStore) {
    let result = match (req.method.as_str(), req.path.as_str()) {
        ("GET", "/api/health") => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true}"#),
        ("GET", "/api/state") => {
            let state = store.read_state();
            write_response(stream, "200 OK", JSON_TYPE, &state)
        }
        ("POST", "/api/pick") => match store.write_state(&req.body) {
            Ok(()) => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true}"#),
            Err(err) => send_error(stream, "400 Bad Request", &err.to_string()),
        },
        ("POST", "/api/reset") => {
            let body = if req.body.trim().is_empty() {
                r#"{"sessionId":null,"mode":"single","topic":"Umum","allowReversed":true,"cards":[],"updatedAt":null}"#
            } else {
                req.body.as_str()
            };
            match store.write_state(body) {
                Ok(()) => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true}"#),
                Err(err) => send_error(stream, "400 Bad Request", &err.to_string()),
            }
        }
        ("GET", "/api/history") => {
            let history = store.read_history_json_array();
            write_response(stream, "200 OK", JSON_TYPE, &history)
        }
        ("POST", "/api/history") => match store.append_history(&req.body) {
            Ok(()) => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true}"#),
            Err(err) => send_error(stream, "400 Bad Request", &err.to_string()),
        },
        ("POST", "/api/history/clear") => match store.clear_history() {
            Ok(()) => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true}"#),
            Err(err) => send_error(stream, "500 Internal Server Error", &err.to_string()),
        },
        ("GET", path) => match assets::get_asset(path) {
            Some(asset) => {
                write_bytes_response(stream, "200 OK", asset.mime, asset.cache, asset.bytes)
            }
            None => send_error(stream, "404 Not Found", "Not found"),
        },
        _ => send_error(stream, "405 Method Not Allowed", "Method not allowed"),
    };

    let _ = result;
}

fn send_error(stream: &mut TcpStream, status: &str, message: &str) -> std::io::Result<()> {
    let escaped = message.replace('"', "'");
    let body = format!(r#"{{"ok":false,"error":"{escaped}"}}"#);
    write_response(stream, status, JSON_TYPE, &body)
}
