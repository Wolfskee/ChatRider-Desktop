// src/components/TitleBar.tsx
import React from 'react';

declare global {
  interface Window {
    electronAPI: {
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
    };
  }
}

export default function TitleBar() {
  return (
    <div className="title-bar">
      <button onClick={() => window.electronAPI.minimizeWindow()}>_</button>
      <button onClick={() => window.electronAPI.maximizeWindow()}>[ ]</button>
      <button onClick={() => window.electronAPI.closeWindow()}>X</button>
    </div>
  );
}
