use std::net::TcpStream;

use crate::assets;
use crate::server::http::{write_bytes_response, write_response, HttpRequest};
use crate::storage::{skins, TarotStore};

const JSON_TYPE: &str = "application/json; charset=utf-8";

pub fn dispatch(stream: &mut TcpStream, req: &HttpRequest, store: &TarotStore) {
    let result = match (req.method.as_str(), req.path.as_str()) {
        ("GET", "/api/health") => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true,"lab":"v2","port":8766}"#),
        ("GET", "/api/state") => {
            let state = store.read_state();
            write_response(stream, "200 OK", JSON_TYPE, &state)
        }
        ("GET", "/api/skins") => {
            let list = skins::list_skins_json(store.skins_dir());
            write_response(stream, "200 OK", JSON_TYPE, &list)
        }
        ("POST", "/api/pick") => match store.write_state(&req.body) {
            Ok(()) => write_response(stream, "200 OK", JSON_TYPE, r#"{"ok":true}"#),
            Err(err) => send_error(stream, "400 Bad Request", &err.to_string()),
        },
        ("POST", "/api/reset") => {
            let body = if req.body.trim().is_empty() {
                r#"{"sessionId":null,"deck_id":"rws-78","reading_mode":"Reflektif","spread_id":"single","mode":"single","topic":"Umum","allowReversed":true,"slot_labels":["Situasi"],"cards":[],"macro_analysis":null,"updatedAt":null}"#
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
        ("GET", path) => {
            if let Some(rest) = path.strip_prefix("/skins/") {
                serve_external_skin(stream, rest, store)
            } else {
                match assets::get_asset(path) {
                    Some(asset) => {
                        write_bytes_response(stream, "200 OK", asset.mime, asset.cache, asset.bytes)
                    }
                    None => send_error(stream, "404 Not Found", "Not found"),
                }
            }
        }
        _ => send_error(stream, "405 Method Not Allowed", "Method not allowed"),
    };

    let _ = result;
}

fn serve_external_skin(
    stream: &mut TcpStream,
    rest: &str,
    store: &TarotStore,
) -> std::io::Result<()> {
    let mut parts = rest.split('/');
    let skin = match parts.next() {
        Some(s) if !s.is_empty() => s,
        _ => return send_error(stream, "400 Bad Request", "Invalid skin path"),
    };
    let file = match parts.next() {
        Some(f) if !f.is_empty() => f,
        _ => return send_error(stream, "400 Bad Request", "Invalid skin path"),
    };
    if parts.next().is_some() {
        return send_error(stream, "400 Bad Request", "Invalid skin path");
    }

    match skins::read_skin_file(store.skins_dir(), skin, file) {
        Some((mime, bytes)) => {
            write_bytes_response(stream, "200 OK", mime, "public, max-age=3600", &bytes)
        }
        None => send_error(stream, "404 Not Found", "Skin file not found"),
    }
}

fn send_error(stream: &mut TcpStream, status: &str, message: &str) -> std::io::Result<()> {
    let escaped = message.replace('"', "'");
    let body = format!(r#"{{"ok":false,"error":"{escaped}"}}"#);
    write_response(stream, status, JSON_TYPE, &body)
}
