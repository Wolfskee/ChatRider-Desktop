# ✨ ChatRider Desktop App ✨

A modern desktop application built with **React**, **Vite**, **Tailwind CSS**, and designed to run on **Electron** or **Tauri**, giving you flexibility between a fully bundled desktop app or a lightweight native alternative.

---

## 🚀 Key Features

- **Fast and responsive UI** with React + Tailwind CSS  
- **Vite-powered frontend** for lightning-fast development  
- **Dual frontend runtime support**: switch between Electron and Tauri builds  
- **Native desktop capabilities**: tray, window controls, and system notifications  
- **Integrated Python backend** support via Tauri or Electron  

---

## 📂 Folder Structure
```
ChatRider-Desktop/
├─ src/ # React + Vite frontend
├─ src-tauri/ # Tauri backend (Rust)
├─ electron/ # Electron main process & configs
├─ server/ # Python backend (launcher.exe)
├─ dist/ # Frontend build output
├─ dist-electron/ # Electron packaged output
└─ package.json
```

---

## 🔧 Installation & Usage

```bash
# Clone the repository
git clone [https://github.com/AlphaCodeAnchor/ChatRider-Desktop.git](https://github.com/Wolfskee/ChatRider-Desktop.git)
cd ChatRider-Desktop

# Install dependencies
npm install
```
### Run Electron (Dev)
```
npm run dev
```

### Run Tauri (Dev)

```
npm run dev:tauri
```

Open http://localhost:8000/swagger in your browser to view swagger interface.

## 💡 Python Backend Integration

* Python backend executable located at: server/launcher.exe

* Automatically launched by Rust backend in Tauri or Node child process in Electron

* Properly killed when closing the application window


## 🛠️ Recommended Tools
* Node.js v20 +
* Rust 1.77 +
* Python 3.x
* Tauri CLI
* Electron 

## 📝 Notes

* Electron bundles Chromium + Node.js, heavier but widely compatible

* Tauri uses native webview, smaller and faster, ideal for lightweight builds

* Frontend development works identically for both targets

* Make sure to adjust the Python backend path if relocating the server/ folder
