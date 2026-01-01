import React from 'react';
import './Menu.css';

const FileMenu = ({ isActive, onClick, onNew, onOpen, onSave, onSaveAs, recentFiles, onLoadRecent }) => {
  return (
    <div className="menu-item">
      <button className="menu-button" onClick={onClick}>
        File
      </button>
      {isActive && (
        <div className="menu-dropdown">
          <div className="menu-item" onClick={onNew}>
            <span>New</span>
            <span className="menu-shortcut">Ctrl+N</span>
          </div>
          <div className="menu-item" onClick={onOpen}>
            <span>Open...</span>
            <span className="menu-shortcut">Ctrl+O</span>
          </div>
          <div className="menu-item" onClick={onSave}>
            <span>Save</span>
            <span className="menu-shortcut">Ctrl+S</span>
          </div>
          <div className="menu-item" onClick={onSaveAs}>
            <span>Save As...</span>
            <span className="menu-shortcut">Ctrl+Shift+S</span>
          </div>
          {recentFiles && recentFiles.length > 0 && (
            <>
              <div className="menu-divider"></div>
              <div className="menu-submenu">
                <div className="menu-item menu-header">Recent Files</div>
                {recentFiles.slice(0, 10).map((file, index) => (
                  <div
                    key={index}
                    className="menu-item menu-sub-item"
                    onClick={() => onLoadRecent(file.filename)}
                  >
                    {file.filename}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FileMenu;

