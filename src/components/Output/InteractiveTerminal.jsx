import React, { useState, useEffect, useRef } from 'react';
import './InteractiveTerminal.css';

const InteractiveTerminal = ({ 
  visible, 
  onClose,
  onExecute,
  output = '',
  isExecuting = false,
  waitingForInput = false,
  inputPrompt = ''
}) => {
  const [inputValue, setInputValue] = useState('');
  const outputRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (visible && waitingForInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [visible, waitingForInput]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  const handleInputSubmit = (e) => {
    e.preventDefault();
    if (waitingForInput && inputValue.trim() !== '') {
      // Send input to running process (this will be wired to WebSocket)
      if (onExecute) {
        onExecute('input', inputValue.trim());
      }
      
      setInputValue('');
    }
  };

  const clearTerminal = () => {
    setInputValue('');
    if (onExecute) {
      onExecute('clear', '');
    }
  };

  // Listen for clear terminal event
  useEffect(() => {
    const handleClear = () => clearTerminal();
    window.addEventListener('clearTerminal', handleClear);
    return () => window.removeEventListener('clearTerminal', handleClear);
  }, []);


  if (!visible) return null;

  return (
    <div className="interactive-terminal-container">
      <div className="terminal-header">
        <span className="terminal-title">Terminal</span>
        <button className="terminal-close" onClick={onClose} title="Hide Terminal (Ctrl+`)">
          ×
        </button>
      </div>
      <div className="terminal-content">
        <div className="terminal-output" ref={outputRef}>
          {output || <span className="terminal-placeholder">Terminal output will appear here...</span>}
        </div>
        {waitingForInput && (
          <div className="terminal-input-container">
            <span className="terminal-prompt">{inputPrompt || '> '}</span>
            <form onSubmit={handleInputSubmit} className="terminal-input-form">
              <input
                ref={inputRef}
                type="text"
                className="terminal-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter input..."
              />
            </form>
          </div>
        )}
        {isExecuting && !waitingForInput && (
          <div className="terminal-executing">
            <span className="executing-indicator">●</span> Running...
          </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveTerminal;

