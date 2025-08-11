// src/global.d.ts
export {};

declare global {
  interface Window {
    electronAPI: {
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      // add more methods if you expose any
    };
  }
}
