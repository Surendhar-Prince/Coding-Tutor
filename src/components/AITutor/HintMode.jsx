import React, { useState } from 'react';
import { getHint } from '../../services/api';
import HintCard from '../Hints/HintCard';
import './HintMode.css';

const HintMode = ({ code, language }) => {
  const [hints, setHints] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetHint = async () => {
    if (!code.trim()) {
      setError('Please write some code before requesting hints.');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const result = await getHint(code, language, null);
      setHints(result.hints || []);
    } catch (err) {
      setError(`Error getting hints: ${err.message}`);
      setHints([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="hint-mode">
      <div className="hint-mode-header">
        <p className="hint-mode-description">
          Get contextual hints for your code without revealing solutions.
        </p>
        <button
          className="get-hint-button"
          onClick={handleGetHint}
          disabled={isLoading}
        >
          {isLoading ? 'Analyzing...' : 'Get Hint'}
        </button>
      </div>

      {error && (
        <div className="hint-mode-error">{error}</div>
      )}

      <div className="hint-mode-results">
        {hints.length === 0 && !isLoading && !error && (
          <div className="hint-mode-placeholder">
            Click "Get Hint" to receive guidance on your code...
          </div>
        )}
        
        {hints.map((hint, index) => (
          <HintCard key={index} hint={hint} index={index + 1} />
        ))}
      </div>
    </div>
  );
};

export default HintMode;

