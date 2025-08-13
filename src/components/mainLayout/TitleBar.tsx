import { Card, CardBody, CardHeader } from "@heroui/react";
import React, { useState } from "react";

declare module "react" {
  interface CSSProperties {
    WebkitAppRegion?: string;
  }
}

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  const handleMinimize = async () => {
    try {
      if (window.electronAPI?.minimizeWindow) {
        await window.electronAPI.minimizeWindow();
      }
    } catch (error) {
      console.error("Error minimizing window:", error);
    }
  };

  const handleMaximize = async () => {
    try {
      if (window.electronAPI?.maximizeWindow) {
        await window.electronAPI.maximizeWindow();
        setIsMaximized(!isMaximized);
      }
    } catch (error) {
      console.error("Error maximizing window:", error);
    }
  };

  const handleClose = async () => {
    try {
      if (window.electronAPI?.closeWindow) {
        await window.electronAPI.closeWindow();
      }
    } catch (error) {
      console.error("Error closing window:", error);
    }
  };

  return (
    <Card
      radius="none"
      className="top-0 left-0 right-0 h-10 bg-content1 shadow-none text-gray-800 select-none text-[13px] font-[400] font-['Segoe_UI',sans-serif] w-full"
      style={{ WebkitAppRegion: "drag" }}
    >
      <CardHeader className="items-center flex justify-between h-full p-0">
        {/* App Title */}
        <div className="pl-4 flex-grow pointer-events-none">MyApp</div>

        {/* Window Controls */}
        <div className="flex h-full">
          {/* Minimize */}
          <button
            onClick={handleMinimize}
            className="w-[46px] h-full flex items-center justify-center hover:bg-gray-200 transition-colors duration-150"
            style={{ WebkitAppRegion: "no-drag" }}
            aria-label="Minimize"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <rect x="1" y="4.5" width="8" height="1" />
            </svg>
          </button>

          {/* Maximize / Restore */}
          <button
            onClick={handleMaximize}
            className="w-[46px] h-full flex items-center justify-center hover:bg-gray-200 transition-colors duration-150"
            style={{ WebkitAppRegion: "no-drag" }}
            aria-label={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? (
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <rect x="2.5" y="2.5" width="5" height="5" />
                <path d="M4.5 2.5V1.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H7.5" />
              </svg>
            ) : (
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <rect x="1.5" y="1.5" width="7" height="7" />
              </svg>
            )}
          </button>

          {/* Close */}
          <button
            onClick={handleClose}
            className="w-[46px] h-full flex items-center justify-center hover:bg-[#e81123] hover:text-white transition-colors duration-150"
            style={{ WebkitAppRegion: "no-drag" }}
            aria-label="Close"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <path d="M2 2l6 6M8 2l-6 6" />
            </svg>
          </button>
        </div>
      </CardHeader>
    </Card>
  );
}

