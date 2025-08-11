import React, { useState } from 'react';

declare module 'react' {
  interface CSSProperties {
    WebkitAppRegion?: string;
  }
}

function CustomTitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  const handleMinimize = async () => {
    try {
      if (window.electronAPI?.minimizeWindow) {
        await window.electronAPI.minimizeWindow();
      }
    } catch (error) {
      console.error('Error minimizing window:', error);
    }
  };

  const handleMaximize = async () => {
    try {
      if (window.electronAPI?.maximizeWindow) {
        await window.electronAPI.maximizeWindow();
        setIsMaximized(!isMaximized);
      }
    } catch (error) {
      console.error('Error maximizing window:', error);
    }
  };

  const handleClose = async () => {
    try {
      if (window.electronAPI?.closeWindow) {
        await window.electronAPI.closeWindow();
      }
    } catch (error) {
      console.error('Error closing window:', error);
    }
  };

  const titleBarStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '32px',
    backgroundColor: '#f0f0f0',
    borderBottom: '1px solid #d0d0d0',
    color: '#333',
    userSelect: 'none',
    WebkitAppRegion: 'drag',
    fontSize: '13px',
    fontFamily: 'Segoe UI, sans-serif',
    margin: '0',
    padding: '0',
    position: 'relative',
    width: '100%',
    boxSizing: 'border-box'
  };

  const titleStyle: React.CSSProperties = {
    paddingLeft: '16px',
    fontWeight: '400',
    pointerEvents: 'none',
    flexGrow: 1
  };

  const controlsStyle: React.CSSProperties = {
    display: 'flex',
    height: '100%'
  };

  const buttonStyle: React.CSSProperties = {
    width: '46px',
    height: '100%',
    border: 'none',
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    WebkitAppRegion: 'no-drag',
    transition: 'background-color 0.15s ease'
  };

  // const minimizeButtonStyle: React.CSSProperties = {
  //   ...buttonStyle,
  // };

  // const maximizeButtonStyle: React.CSSProperties = {
  //   ...buttonStyle,
  // };

  // const closeButtonStyle: React.CSSProperties = {
  //   ...buttonStyle,
  // };

  const [minHover, setMinHover] = useState(false);
  const [maxHover, setMaxHover] = useState(false);
  const [closeHover, setCloseHover] = useState(false);

  return (
    <div style={titleBarStyle}>
      {/* App Title */}
      <div style={titleStyle}>
        MyApp
      </div>

      {/* Window Controls */}
      <div style={controlsStyle}>
        {/* Minimize Button */}
        <button
          onClick={handleMinimize}
          style={{
            ...buttonStyle,
            backgroundColor: minHover ? '#e0e0e0' : 'transparent'
          }}
          onMouseEnter={() => setMinHover(true)}
          onMouseLeave={() => setMinHover(false)}
          aria-label="Minimize"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <rect x="1" y="4.5" width="8" height="1" />
          </svg>
        </button>

        {/* Maximize/Restore Button */}
        <button
          onClick={handleMaximize}
          style={{
            ...buttonStyle,
            backgroundColor: maxHover ? '#e0e0e0' : 'transparent'
          }}
          onMouseEnter={() => setMaxHover(true)}
          onMouseLeave={() => setMaxHover(false)}
          aria-label={isMaximized ? "Restore" : "Maximize"}
        >
          {isMaximized ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="2.5" y="2.5" width="5" height="5" />
              <path d="M4.5 2.5V1.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H7.5" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="1.5" y="1.5" width="7" height="7" />
            </svg>
          )}
        </button>

        {/* Close Button */}
        <button
          onClick={handleClose}
          style={{
            ...buttonStyle,
            backgroundColor: closeHover ? '#e81123' : 'transparent',
            color: closeHover ? 'white' : '#333'
          }}
          onMouseEnter={() => setCloseHover(true)}
          onMouseLeave={() => setCloseHover(false)}
          aria-label="Close"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M2 2l6 6M8 2l-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default CustomTitleBar;