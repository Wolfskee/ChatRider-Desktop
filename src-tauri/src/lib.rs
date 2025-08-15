mod backend;

use std::{
    sync::{Arc, Mutex},
};
use crate::backend::Backend;

pub struct App {
    backend: Arc<Mutex<Backend>>,
}

impl App {
    pub fn new() -> Self {
        Self {
            backend: Arc::new(Mutex::new(Backend { handle: None })),
        }
    }

    pub fn run(&self) {
        let backend_clone = self.backend.clone();

        tauri::Builder::default()
            .setup({
                let backend_setup = backend_clone.clone();
                move |_app| {
                    let backend = Backend::spawn();
                    *backend_setup.lock().unwrap() = backend;
                    Ok(())
                }
            })
            .on_window_event({
                let backend_event = backend_clone.clone(); 
                move |_window, event| {
                    if let tauri::WindowEvent::CloseRequested { .. } = event {
                        backend_event.lock().unwrap().kill();
                    }
                }
            })
            .run(tauri::generate_context!())
            .expect("error while running Tauri application");
    }
}
