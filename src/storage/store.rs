use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

const MAX_HISTORY_ENTRIES: usize = 200;
pub const DEFAULT_STATE_JSON: &str =
    r#"{"sessionId":null,"mode":"single","topic":"Umum","allowReversed":true,"cards":[],"updatedAt":null}"#;

pub struct TarotStore {
    lock: Arc<Mutex<()>>,
    data_dir: PathBuf,
    state_path: PathBuf,
    history_path: PathBuf,
}

impl TarotStore {
    pub fn new(data_dir: PathBuf) -> Self {
        let state_path = data_dir.join("picked_cards.json");
        let history_path = data_dir.join("reading_history.jsonl");
        Self {
            lock: Arc::new(Mutex::new(())),
            data_dir,
            state_path,
            history_path,
        }
    }

    pub fn init(&self) -> io::Result<()> {
        let _guard = self.lock_store();
        fs::create_dir_all(&self.data_dir)?;
        if !self.state_path.exists() {
            write_atomic(&self.state_path, DEFAULT_STATE_JSON.as_bytes())?;
        }
        if !self.history_path.exists() {
            fs::write(&self.history_path, "")?;
        }
        Ok(())
    }

    pub fn read_state(&self) -> String {
        let _guard = self.lock_store();
        fs::read_to_string(&self.state_path)
            .ok()
            .filter(|text| is_json_object(text))
            .unwrap_or_else(|| DEFAULT_STATE_JSON.to_string())
    }

    pub fn write_state(&self, body: &str) -> io::Result<()> {
        let trimmed = body.trim();
        if !is_json_object(trimmed) {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "State payload must be a JSON object",
            ));
        }
        let _guard = self.lock_store();
        write_atomic(&self.state_path, trimmed.as_bytes())
    }

    pub fn read_history_json_array(&self) -> String {
        let _guard = self.lock_store();
        let raw = fs::read_to_string(&self.history_path).unwrap_or_default();
        let lines: Vec<&str> = raw
            .lines()
            .map(str::trim)
            .filter(|line| is_json_object(line))
            .rev()
            .collect();

        let mut out = String::with_capacity(raw.len() + 2);
        out.push('[');
        out.push_str(&lines.join(","));
        out.push(']');
        out
    }

    pub fn append_history(&self, entry_json: &str) -> io::Result<()> {
        let compact = compact_json_line(entry_json);
        if !is_json_object(&compact) {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "History entry must be a JSON object",
            ));
        }

        let _guard = self.lock_store();
        let raw = fs::read_to_string(&self.history_path).unwrap_or_default();
        let incoming_id = extract_session_id(&compact);

        let mut entries: Vec<String> = raw
            .lines()
            .map(str::trim)
            .filter(|line| is_json_object(line))
            .filter(|line| match (&incoming_id, extract_session_id(line)) {
                (Some(new_id), Some(existing_id)) => new_id != &existing_id,
                _ => true,
            })
            .map(ToString::to_string)
            .collect();

        entries.push(compact);
        if entries.len() > MAX_HISTORY_ENTRIES {
            let overflow = entries.len() - MAX_HISTORY_ENTRIES;
            entries.drain(0..overflow);
        }

        let mut content = entries.join("\n");
        if !content.is_empty() {
            content.push('\n');
        }
        write_atomic(&self.history_path, content.as_bytes())
    }

    pub fn clear_history(&self) -> io::Result<()> {
        let _guard = self.lock_store();
        write_atomic(&self.history_path, b"")
    }

    fn lock_store(&self) -> std::sync::MutexGuard<'_, ()> {
        self.lock.lock().unwrap_or_else(|poison| poison.into_inner())
    }
}

fn write_atomic(dest: &Path, bytes: &[u8]) -> io::Result<()> {
    let file_name = dest
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("state.dat");
    let tmp = dest.with_file_name(format!("{file_name}.tmp"));
    fs::write(&tmp, bytes)?;

    if dest.exists() {
        let _ = fs::remove_file(dest);
    }

    if fs::rename(&tmp, dest).is_err() {
        fs::copy(&tmp, dest)?;
        let _ = fs::remove_file(&tmp);
    }
    Ok(())
}

fn is_json_object(text: &str) -> bool {
    let trimmed = text.trim();
    trimmed.starts_with('{') && trimmed.ends_with('}')
}

fn compact_json_line(text: &str) -> String {
    text.trim()
        .lines()
        .map(str::trim)
        .collect::<Vec<_>>()
        .join(" ")
}

fn extract_session_id(json: &str) -> Option<String> {
    let marker = "\"sessionId\"";
    let start = json.find(marker)? + marker.len();
    let after_key = json[start..].trim_start();
    let after_colon = after_key.strip_prefix(':')?.trim_start();
    let rest = after_colon.strip_prefix('"')?;
    let end = rest.find('"')?;
    let id = &rest[..end];
    if id.is_empty() {
        None
    } else {
        Some(id.to_string())
    }
}
