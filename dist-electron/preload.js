// 安全地暴露Electron API到渲染进程
import { contextBridge, ipcRenderer } from 'electron';
// 通过contextBridge安全地暴露API
contextBridge.exposeInMainWorld('electronAPI', {
    minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
    maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
    closeWindow: () => ipcRenderer.invoke('window:close'),
});
//# sourceMappingURL=preload.js.map