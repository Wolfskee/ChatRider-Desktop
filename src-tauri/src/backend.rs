use std::process::{Child, Command, Stdio};

pub struct Backend {
    pub handle: Option<Child>,
}

impl Backend {
    pub fn spawn() -> Self {
        let launcher_path = std::env::current_dir()
            .expect("Failed to get cwd")
            .join("../server/launcher.exe");

        println!("Launching backend at {:?}", launcher_path);

        let child = Command::new(launcher_path)
            .stdout(Stdio::inherit())
            .stderr(Stdio::inherit())
            .spawn()
            .expect("Failed to launch python backend");

        Self {
            handle: Some(child),
        }
    }

    pub fn kill(&mut self) {
        if let Some(child) = self.handle.take() {
            let _ = Command::new("taskkill")
                .args(&["/F", "/T", "/PID", &child.id().to_string()])
                .status();
            println!("Backend killed");
        }
    }
}
