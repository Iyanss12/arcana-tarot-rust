use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

use crate::storage::skins;

const MAX_HISTORY_ENTRIES: usize = 200;
pub const DEFAULT_STATE_JSON: &str =
    r#"{"sessionId":null,"deck_id":"rws-78","reading_mode":"Reflektif","spread_id":"single","mode":"single","topic":"Umum","allowReversed":true,"slot_labels":["Situasi"],"cards":[],"macro_analysis":null,"updatedAt":null}"#;

struct MemoryState {
    current_state_json: String,
    history_entries: Vec<String>,
}

pub struct TarotStore {
    memory: Arc<Mutex<MemoryState>>,
    data_dir: PathBuf,
    skins_dir: PathBuf,
}

impl TarotStore {
    pub fn new(data_dir: PathBuf) -> Self {
        let skins_dir = data_dir.join("skins");
        Self {
            memory: Arc::new(Mutex::new(MemoryState {
                current_state_json: DEFAULT_STATE_JSON.to_string(),
                history_entries: Vec::new(),
            })),
            data_dir,
            skins_dir,
        }
    }

    pub fn skins_dir(&self) -> &Path {
        &self.skins_dir
    }

    pub fn init(&self) -> io::Result<()> {
        fs::create_dir_all(&self.data_dir)?;
        skins::ensure_skins_dir(&self.skins_dir)?;
        Ok(())
    }

    pub fn read_state(&self) -> String {
        let guard = self.lock_memory();
        guard.current_state_json.clone()
    }

    pub fn write_state(&self, body: &str) -> io::Result<()> {
        let trimmed = body.trim();
        if !is_json_object(trimmed) {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "State payload must be a JSON object",
            ));
        }
        let mut guard = self.lock_memory();
        guard.current_state_json = trimmed.to_string();
        Ok(())
    }

    pub fn read_history_json_array(&self) -> String {
        let guard = self.lock_memory();
        let total_len: usize = guard.history_entries.iter().map(String::len).sum();
        let mut out = String::with_capacity(total_len + guard.history_entries.len() + 2);
        out.push('[');
        for (idx, line) in guard.history_entries.iter().rev().enumerate() {
            if idx > 0 {
                out.push(',');
            }
            out.push_str(line);
        }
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

        let mut guard = self.lock_memory();
        let incoming_id = extract_session_id(&compact);

        if let Some(new_id) = incoming_id {
            guard.history_entries.retain(|line| {
                match extract_session_id(line) {
                    Some(existing_id) => existing_id != new_id,
                    None => true,
                }
            });
        }

        guard.history_entries.push(compact);
        if guard.history_entries.len() > MAX_HISTORY_ENTRIES {
            let overflow = guard.history_entries.len() - MAX_HISTORY_ENTRIES;
            guard.history_entries.drain(0..overflow);
        }
        Ok(())
    }

    pub fn clear_history(&self) -> io::Result<()> {
        let mut guard = self.lock_memory();
        guard.history_entries.clear();
        Ok(())
    }

    fn lock_memory(&self) -> std::sync::MutexGuard<'_, MemoryState> {
        self.memory.lock().unwrap_or_else(|poison| poison.into_inner())
    }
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
