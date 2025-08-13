import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isDev = !app.isPackaged;
function createWindow() {
    const preloadPath = isDev
        ? path.join(__dirname, '../dist-electron/preload.js') // Go up one level then into dist-electron
        : path.join(__dirname, 'preload.js');
    console.log('Preload path:', preloadPath);
    const win = new BrowserWindow({
        width: 1600,
        height: 900,
        minWidth: 1600,
        minHeight: 900,
        frame: false,
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (isDev) {
        win.loadURL('http://localhost:5173');
        win.webContents.openDevTools();
    }
    else {
        win.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    return win;
}
app.whenReady().then(() => {
    const mainWindow = createWindow();
    // Store reference to main window
    let currentWindow = mainWindow;
    // Handle window controls with invoke/handle pattern
    ipcMain.handle('window:minimize', () => {
        console.log('Received window:minimize');
        if (currentWindow && !currentWindow.isDestroyed()) {
            currentWindow.minimize();
            return true;
        }
        return false;
    });
    ipcMain.handle('window:maximize', () => {
        console.log('Received window:maximize');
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
        console.log('Received window:close');
        if (currentWindow && !currentWindow.isDestroyed()) {
            currentWindow.close();
            return true;
        }
        return false;
    });
    // Update window reference when focused
    app.on('browser-window-focus', (event, win) => {
        currentWindow = win;
    });
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        app.quit();
});
//# sourceMappingURL=main.js.map