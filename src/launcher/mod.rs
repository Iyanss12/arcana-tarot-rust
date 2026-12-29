use std::fs;
use std::io;
use std::path::PathBuf;
use std::process::Command;

use crate::config::AppConfig;

pub fn open_and_wait(config: &AppConfig, port: u16) -> io::Result<()> {
    let browser = find_browser().ok_or_else(|| {
        io::Error::new(
            io::ErrorKind::NotFound,
            "Tidak menemukan Google Chrome atau Microsoft Edge.",
        )
    })?;

    fs::create_dir_all(&config.profile_dir)?;
    let url = format!("http://127.0.0.1:{port}");

    let mut child = Command::new(browser)
        .arg(format!("--app={url}"))
        .arg(format!("--user-data-dir={}", config.profile_dir.display()))
        .arg(format!("--window-position={},{}", config.window_x, config.window_y))
        .arg(format!("--window-size={},{}", config.window_w, config.window_h))
        .arg("--no-first-run")
        .arg("--no-default-browser-check")
        .spawn()?;

    let _ = child.wait();
    Ok(())
}

fn find_browser() -> Option<PathBuf> {
    let candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ];

    candidates
        .iter()
        .map(PathBuf::from)
        .find(|path| path.exists())
}
