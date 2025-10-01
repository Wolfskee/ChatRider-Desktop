import { spawn } from 'child_process';
import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import os from 'os';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let pythonProcess = null;
const isDev = !app.isPackaged;
// 设置是否启动launcher，可以通过环境变量控制
const ENABLE_LAUNCHER = process.env.ENABLE_LAUNCHER !== 'false';
const backendPath = isDev
    ? path.join(__dirname, '../server/launcher.exe')
    : path.join(process.resourcesPath, 'server', 'launcher.exe');
function createWindow() {
    const preloadPath = isDev
        ? path.join(__dirname, '../dist-electron/preload.js')
        : path.join(__dirname, 'preload.js');
    const win = new BrowserWindow({
        width: 1600,
        height: 900,
        minWidth: 600,
        minHeight: 400,
        frame: false,
        autoHideMenuBar: true,
        webPreferences: {
            preload: preloadPath,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false, // 需要为preload脚本禁用sandbox
            webSecurity: true, // 启用web安全
        },
    });
    // 设置内容安全策略
    win.webContents.session.webRequest.onHeadersReceived((details, callback) => {
        const csp = isDev
            ? // 开发环境：允许更多资源用于热重载和调试
                "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:; " +
                    "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:* https:; " +
                    "style-src 'self' 'unsafe-inline' https:; " +
                    "img-src 'self' data: blob: https:; " +
                    "font-src 'self' data: https:; " +
                    "connect-src 'self' http://localhost:* http://127.0.0.1:* https: ws: wss:; " +
                    "frame-src 'none'; " +
                    "object-src 'none'; " +
                    "base-uri 'self';"
            : // 生产环境：更严格的安全策略
                "default-src 'self'; " +
                    "script-src 'self'; " +
                    "style-src 'self' 'unsafe-inline'; " +
                    "img-src 'self' data: blob:; " +
                    "font-src 'self' data:; " +
                    "connect-src 'self' http://localhost:* http://127.0.0.1:*; " +
                    "frame-src 'none'; " +
                    "object-src 'none'; " +
                    "base-uri 'self';";
        callback({
            responseHeaders: {
                ...details.responseHeaders,
                'Content-Security-Policy': [csp]
            }
        });
    });
    if (isDev) {
        win.loadURL('http://localhost:5173');
        win.webContents.openDevTools();
    }
    else {
        win.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    win.on('close', () => {
        app.quit();
    });
    return win;
}
app.whenReady().then(() => {
    // 只有在启用launcher时才启动Python后端
    if (ENABLE_LAUNCHER) {
        freePortSync(8000);
        pythonProcess = spawn(backendPath, [], { stdio: 'pipe' });
        pythonProcess.on('error', (err) => {
            console.error('Failed to start Python process:', err);
        });
        pythonProcess.stdout.on('data', (data) => {
            console.log(`[Python stdout]: ${data.toString()}`);
        });
        pythonProcess.stderr.on('data', (data) => {
            console.error(`[Python stderr]: ${data.toString()}`);
        });
        pythonProcess.on('close', (code) => {
            console.log(`Python process exited with code ${code}`);
        });
    }
    else {
        console.log('Launcher is disabled. Python backend will not be started.');
    }
    const mainWindow = createWindow();
    let currentWindow = mainWindow;
    // Handle window controls with invoke/handle pattern
    ipcMain.handle('window:minimize', () => {
        if (currentWindow && !currentWindow.isDestroyed()) {
            currentWindow.minimize();
            return true;
        }
        return false;
    });
    ipcMain.handle('window:maximize', () => {
        if (currentWindow && !currentWindow.isDestroyed()) {
            if (currentWindow.isMaximized()) {
                currentWindow.unmaximize();
            }
            else {
                currentWindow.maximize();
            }
            return true;
        }
        return false;
    });
    ipcMain.handle('window:close', () => {
        if (currentWindow && !currentWindow.isDestroyed()) {
            currentWindow.close();
            return true;
        }
        return false;
    });
    app.on('browser-window-focus', (event, win) => {
        currentWindow = win;
    });
});
app.on('before-quit', (event) => {
    if (pythonProcess && pythonProcess.pid) {
        console.log(`Attempting to kill Python process with PID: ${pythonProcess.pid}`);
        try {
            if (os.platform() === 'win32') {
                execSync(`taskkill /PID ${pythonProcess.pid} /F /T`);
            }
            else {
                process.kill(pythonProcess.pid, 'SIGKILL');
            }
            console.log('Python backend killed.');
        }
        catch (e) {
            console.error('Failed to kill Python backend:', e);
        }
        pythonProcess = null;
    }
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        app.quit();
});
function freePortSync(port) {
    try {
        const output = execSync(`netstat -ano | findstr :${port}`).toString();
        output.split('\n').forEach((line) => {
            const parts = line.trim().split(/\s+/);
            const pid = parseInt(parts[4], 10);
            if (!pid || pid === 0)
                return;
            execSync(`taskkill /PID ${pid} /F`);
            console.log(`Killed process ${pid} on port ${port}`);
        });
    }
    catch (e) {
        // No process using port, safe to continue
    }
}
//# sourceMappingURL=main.js.map