use std::fs;
use std::io;
use std::path::Path;

pub fn ensure_skins_dir(skins_dir: &Path) -> io::Result<()> {
    fs::create_dir_all(skins_dir)
}

pub fn list_skins_json(skins_dir: &Path) -> String {
    let read_dir = match fs::read_dir(skins_dir) {
        Ok(rd) => rd,
        Err(_) => return "[]".to_string(),
    };

    let mut skin_entries: Vec<(String, Vec<String>)> = Vec::new();
    for entry in read_dir.flatten() {
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }
        let name = match path.file_name().and_then(|n| n.to_str()) {
            Some(n) if is_safe_segment(n) => n.to_string(),
            _ => continue,
        };

        let mut files: Vec<String> = Vec::new();
        if let Ok(inner) = fs::read_dir(&path) {
            for file_entry in inner.flatten() {
                let fpath = file_entry.path();
                if !fpath.is_file() {
                    continue;
                }
                if let Some(fname) = fpath.file_name().and_then(|n| n.to_str()) {
                    if is_safe_segment(fname) && image_mime(fname).is_some() {
                        files.push(fname.to_string());
                    }
                }
            }
        }
        files.sort();
        if !files.is_empty() {
            skin_entries.push((name, files));
        }
    }

    skin_entries.sort_by(|a, b| a.0.cmp(&b.0));

    let items: Vec<String> = skin_entries
        .iter()
        .map(|(id, files)| {
            let has_back = files.iter().any(|f| {
                let lower = f.to_ascii_lowercase();
                lower.starts_with("back.")
            });
            let file_list = files
                .iter()
                .map(|f| format!("\"{}\"", escape_json(f)))
                .collect::<Vec<_>>()
                .join(",");
            format!(
                r#"{{"id":"{}","hasBack":{has_back},"files":[{file_list}]}}"#,
                escape_json(id)
            )
        })
        .collect();

    format!("[{}]", items.join(","))
}

pub fn read_skin_file(
    skins_dir: &Path,
    skin_name: &str,
    file_name: &str,
) -> Option<(&'static str, Vec<u8>)> {
    if !is_safe_segment(skin_name) || !is_safe_segment(file_name) {
        return None;
    }
    let mime = image_mime(file_name)?;

    let canonical_root = fs::canonicalize(skins_dir).ok()?;
    let candidate = skins_dir.join(skin_name).join(file_name);
    let canonical_target = fs::canonicalize(&candidate).ok()?;

    if !canonical_target.starts_with(&canonical_root) || !canonical_target.is_file() {
        return None;
    }

    let bytes = fs::read(&canonical_target).ok()?;
    Some((mime, bytes))
}

fn is_safe_segment(seg: &str) -> bool {
    if seg.is_empty() || seg == "." || seg == ".." {
        return false;
    }
    !seg.contains('/')
        && !seg.contains('\\')
        && !seg.contains("..")
        && !seg.contains(':')
        && !seg.contains('\0')
        && !seg.contains('%')
        && !seg.starts_with('.')
}

fn image_mime(name: &str) -> Option<&'static str> {
    let lower = name.to_ascii_lowercase();
    if lower.ends_with(".webp") {
        Some("image/webp")
    } else if lower.ends_with(".png") {
        Some("image/png")
    } else if lower.ends_with(".jpg") || lower.ends_with(".jpeg") {
        Some("image/jpeg")
    } else {
        None
    }
}

fn escape_json(value: &str) -> String {
    value
        .replace('\\', "\\\\")
        .replace('"', "\\\"")
        .replace('\n', "")
        .replace('\r', "")
}
