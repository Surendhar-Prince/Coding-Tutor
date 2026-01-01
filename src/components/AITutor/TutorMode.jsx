import React, { useState, useEffect, useRef } from 'react';
import CodeMonitor from './CodeMonitor';
import ChatInterface from './ChatInterface';
import './TutorMode.css';

const TutorMode = ({ code, language }) => {
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm monitoring your code and ready to help. What are you trying to build? Feel free to ask questions about concepts, logic, or approaches - I'll guide you without giving away the solution!"
    }
  ]);
  const [codeObservations, setCodeObservations] = useState(null);

  useEffect(() => {
    // Start monitoring on mount
    setIsMonitoring(true);
    
    return () => {
      setIsMonitoring(false);
    };
  }, []);

  const handleMessage = async (message) => {
    // Add user message to history
    const userMessage = { role: 'user', content: message };
    setChatHistory(prev => [...prev, userMessage]);

    // Get AI response
    try {
      const response = await fetch('http://localhost:8000/api/ai-tutor/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          current_code: code,
          language,
          conversation_history: chatHistory.slice(-10), // Last 10 messages
          code_observations: codeObservations
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      const aiMessage = { role: 'assistant', content: data.response };
      setChatHistory(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}. Please try again.`
      };
      setChatHistory(prev => [...prev, errorMessage]);
    }
  };

  const handleObservationsUpdate = (observations) => {
    setCodeObservations(observations);
  };

  return (
    <div className="tutor-mode">
      <CodeMonitor
        code={code}
        language={language}
        isActive={isMonitoring}
        onObservationsUpdate={handleObservationsUpdate}
      />
      
      <div className="tutor-status">
        <span className={`status-indicator ${isMonitoring ? 'active' : ''}`}>●</span>
        <span className="status-text">
          {isMonitoring ? 'Monitoring: ACTIVE' : 'Monitoring: INACTIVE'}
        </span>
      </div>

      <ChatInterface
        chatHistory={chatHistory}
        onSendMessage={handleMessage}
      />
    </div>
  );
};

export default TutorMode;

