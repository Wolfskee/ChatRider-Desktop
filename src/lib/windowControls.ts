import { getCurrentWindow } from '@tauri-apps/api/window';

export const minimizeWindow = async () => {
    if (window.electronAPI?.minimizeWindow) {
        await window.electronAPI.minimizeWindow();
    } else {
        const win = getCurrentWindow();
        await win.minimize();
    }
};

export const maximizeWindow = async () => {
    if (window.electronAPI?.maximizeWindow) {
        await window.electronAPI.maximizeWindow();
    } else {
        const win = getCurrentWindow();
        const maximized = await win.isMaximized();
        if (maximized) {
            await win.unmaximize();
        } else {
            await win.maximize();
        }
    }
};

export const closeWindow = async () => {
    if (window.electronAPI?.closeWindow) {
        await window.electronAPI.closeWindow();
    } else {
        const win = getCurrentWindow();
        await win.close();
    }
};
