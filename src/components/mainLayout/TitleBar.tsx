import { closeWindow, maximizeWindow, minimizeWindow } from "@/lib/windowControls";
import { Card, CardHeader } from "@heroui/react";
import { Minus, PictureInPicture2, Square, X } from "lucide-react";
import { useState } from "react";


declare module "react" {
  interface CSSProperties {
    WebkitAppRegion?: string;
  }
}

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);
  const handleMinimize = async () => await minimizeWindow();
  const handleMaximize = async () => {
    await maximizeWindow();
    setIsMaximized(!isMaximized);
  };
  const handleClose = async () => await closeWindow();

  return (
    <Card
      radius="none"
      className="top-0 left-0 right-0 h-10 bg-content1 shadow-none text-default-800 select-none text-[13px] font-[400] font-['Segoe_UI',sans-serif] w-full"
      style={{ WebkitAppRegion: "drag" }}
    >
      <CardHeader className="items-center flex justify-between h-full p-0">
        {/* App Title */}
        <div className="pl-4 flex-grow pointer-events-none"></div>

        <div className="flex h-full">
          {/* Minimize */}
          <button
            onClick={handleMinimize}
            className="w-[46px] h-full flex items-center justify-center hover:bg-default-200 transition-colors duration-150"
            style={{ WebkitAppRegion: "no-drag" }}
            aria-label="Minimize"
          >
            <Minus size={20} />
          </button>

          {/* Maximize / Restore */}
          <button
            onClick={handleMaximize}
            className="w-[46px] h-full flex items-center justify-center hover:bg-default-200 transition-colors duration-150"
            style={{ WebkitAppRegion: "no-drag" }}
            aria-label={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? (
              <PictureInPicture2 size={20} />

            ) : (
              <Square size={20} />

            )}
          </button>

          {/* Close */}
          <button
            onClick={handleClose}
            className="w-[46px] h-full flex items-center justify-center hover:bg-[#e81123] hover:text-white transition-colors duration-150"
            style={{ WebkitAppRegion: "no-drag" }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
      </CardHeader>
    </Card>
  );
}

