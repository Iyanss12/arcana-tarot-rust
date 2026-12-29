#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod assets;
mod config;
mod launcher;
mod server;
mod storage;

use std::sync::atomic::Ordering;
use std::sync::Arc;
use std::thread;
use std::time::Duration;

use config::AppConfig;
use storage::TarotStore;

fn main() {
    let config = AppConfig::from_env();
    let store = Arc::new(TarotStore::new(config.data_dir.clone()));

    if store.init().is_err() {
        return;
    }

    let (port, running) = match server::start_server(config.preferred_port, Arc::clone(&store)) {
        Ok(res) => res,
        Err(_) => return,
    };

    if config.no_browser {
        loop {
            thread::sleep(Duration::from_secs(3600));
        }
    }

    let _ = launcher::open_and_wait(&config, port);
    running.store(false, Ordering::Relaxed);
}
