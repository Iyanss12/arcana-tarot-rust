mod http;
mod routes;

use std::io;
use std::net::TcpListener;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;

use crate::storage::TarotStore;

pub fn start_server(
    preferred_port: u16,
    store: Arc<TarotStore>,
) -> io::Result<(u16, Arc<AtomicBool>)> {
    let listener = TcpListener::bind(("127.0.0.1", preferred_port))
        .or_else(|_| TcpListener::bind(("127.0.0.1", 0)))?;
    let port = listener.local_addr()?.port();
    let running = Arc::new(AtomicBool::new(true));
    let running_flag = Arc::clone(&running);

    thread::spawn(move || {
        for incoming in listener.incoming() {
            if !running_flag.load(Ordering::Relaxed) {
                break;
            }
            if let Ok(mut stream) = incoming {
                let store_ref = Arc::clone(&store);
                thread::spawn(move || {
                    if let Ok(Some(req)) = http::read_request(&mut stream) {
                        routes::dispatch(&mut stream, &req, &store_ref);
                    }
                });
            }
        }
    });

    Ok((port, running))
}
