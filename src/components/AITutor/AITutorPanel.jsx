import React, { useState } from 'react';
import HintMode from './HintMode';
import TutorMode from './TutorMode';
import './AITutorPanel.css';

const AITutorPanel = ({ isOpen, onClose, code, language }) => {
  const [activeMode, setActiveMode] = useState('hint'); // 'hint' or 'tutor'

  if (!isOpen) return null;

  return (
    <>
      <div className="ai-tutor-overlay" onClick={onClose}></div>
      <div className="ai-tutor-panel">
        <div className="ai-tutor-header">
          <h2>AI Coding Assistant</h2>
          <button className="ai-tutor-close" onClick={onClose} title="Close (Ctrl+/)">
            ×
          </button>
        </div>
        
        <div className="ai-tutor-tabs">
          <button
            className={`ai-tutor-tab ${activeMode === 'hint' ? 'active' : ''}`}
            onClick={() => setActiveMode('hint')}
          >
            Hint Mode
          </button>
          <button
            className={`ai-tutor-tab ${activeMode === 'tutor' ? 'active' : ''}`}
            onClick={() => setActiveMode('tutor')}
          >
            AI Tutor Mode
          </button>
        </div>

        <div className="ai-tutor-content">
          {activeMode === 'hint' ? (
            <HintMode code={code} language={language} />
          ) : (
            <TutorMode code={code} language={language} />
          )}
        </div>
      </div>
    </>
  );
};

export default AITutorPanel;

