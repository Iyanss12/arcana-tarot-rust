use std::path::{Path, PathBuf};

#[derive(Clone, Debug)]
pub struct AppConfig {
    pub preferred_port: u16,
    pub data_dir: PathBuf,
    pub profile_dir: PathBuf,
    pub window_x: i32,
    pub window_y: i32,
    pub window_w: i32,
    pub window_h: i32,
    pub no_browser: bool,
}

impl AppConfig {
    pub fn from_env() -> Self {
        let no_browser = std::env::args().any(|arg| arg == "--no-browser");
        let root = resolve_project_root();
        let data_dir = root.join("data");
        let profile_dir = data_dir.join("browser_profile");

        Self {
            preferred_port: 8765,
            data_dir,
            profile_dir,
            window_x: 120,
            window_y: 50,
            window_w: 1680,
            window_h: 960,
            no_browser,
        }
    }
}

fn resolve_project_root() -> PathBuf {
    let exe_dir = std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(Path::to_path_buf))
        .unwrap_or_else(|| std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")));

    if is_cargo_profile_dir(&exe_dir) {
        if let Some(root) = exe_dir.parent().and_then(Path::parent) {
            return root.to_path_buf();
        }
    }

    exe_dir
}

fn is_cargo_profile_dir(path: &Path) -> bool {
    let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("");
    let parent = path
        .parent()
        .and_then(Path::file_name)
        .and_then(|n| n.to_str())
        .unwrap_or("");

    parent == "target" && (name == "release" || name == "debug")
}
