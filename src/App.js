import React, { useState, useCallback, useEffect, useRef } from 'react';
import './App.css';
import NavBar from './components/Navigation/NavBar';
import CodeEditor from './components/Editor/CodeEditor';
import ResizableTerminal from './components/Output/ResizableTerminal';
import AITutorPanel from './components/AITutor/AITutorPanel';
import Dashboard from './components/Dashboard/Dashboard';
import { WebSocketExecutionService } from './services/websocketService';
import { saveFile, openFile } from './services/fileOperations';
import { saveFileToStorage, loadFileFromStorage, listFilesFromStorage } from './services/fileStorage';
import { runCode } from './services/api';

function App() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('c');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [hints, setHints] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentView, setCurrentView] = useState('editor');
  const [executionTime, setExecutionTime] = useState(0);
  const [stats, setStats] = useState({
    totalRuns: 0,
    successCount: 0,
    errorCount: 0,
    hintsRequested: 0,
  });
  
  // New state for redesigned UI
  const [terminalVisible, setTerminalVisible] = useState(false);
  const [aiTutorOpen, setAITutorOpen] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [waitingForInput, setWaitingForInput] = useState(false);
  const [inputPrompt, setInputPrompt] = useState('');
  const editorRef = useRef(null);
  const [recentFiles, setRecentFiles] = useState([]);
  const wsServiceRef = useRef(null);

  // Initialize WebSocket service
  useEffect(() => {
    const wsService = new WebSocketExecutionService();
    
    const onOutput = (output) => {
      setTerminalOutput(prev => prev + output);
      setTerminalVisible(true);
    };
    
    const onError = (error) => {
      setTerminalOutput(prev => prev + '\n[ERROR] ' + error + '\n');
      setTerminalVisible(true);
      setError(error);
    };
    
    const onInputRequired = (prompt) => {
      setWaitingForInput(true);
      setInputPrompt(prompt || '> ');
    };
    
    const onComplete = (result) => {
      setIsExecuting(false);
      setWaitingForInput(false);
      setIsRunning(false);
      if (result && result.success !== undefined) {
        setStats(prev => ({
          ...prev,
          totalRuns: prev.totalRuns + 1,
          successCount: result.success ? prev.successCount + 1 : prev.successCount,
          errorCount: result.success ? prev.errorCount : prev.errorCount + 1,
        }));
      }
    };
    
    wsService.connect(onOutput, onError, onInputRequired, onComplete);
    wsServiceRef.current = wsService;
    
    return () => {
      if (wsServiceRef.current) {
        wsServiceRef.current.disconnect();
      }
    };
  }, []);

  // Load recent files on mount
  useEffect(() => {
    loadRecentFiles();
  }, []);

  const loadRecentFiles = async () => {
    try {
      const files = await listFilesFromStorage();
      setRecentFiles(files);
    } catch (error) {
      console.error('Error loading recent files:', error);
    }
  };

  const handleCodeChange = useCallback((newCode) => {
    setCode(newCode);
  }, []);

  const handleLanguageChange = useCallback((newLanguage) => {
    setLanguage(newLanguage);
    setCode('');
    setOutput('');
    setTerminalOutput('');
    setError('');
    setHints([]);
  }, []);

  // Terminal execute handler (for WebSocket input)
  const handleTerminalExecute = useCallback((type, data) => {
    if (type === 'input' && wsServiceRef.current) {
      setTerminalOutput(prev => prev + data + '\n');
      wsServiceRef.current.sendInput(data);
      setWaitingForInput(false);
      setInputPrompt('');
    }
  }, []);

  // File operations
  const handleNewFile = useCallback(() => {
    if (code.trim() && window.confirm('Are you sure? Unsaved changes will be lost.')) {
      setCode('');
      setTerminalOutput('');
      setError('');
      setOutput('');
      setHints([]);
    } else if (!code.trim()) {
      setCode('');
      setTerminalOutput('');
      setError('');
      setOutput('');
      setHints([]);
    }
  }, [code]);

  const handleOpenFile = useCallback(async () => {
    try {
      const result = await openFile();
      if (result.success && result.content) {
        setCode(result.content);
        if (result.extension) {
          const extMap = {
            'c': 'c',
            'cpp': 'cpp',
            'py': 'python',
            'java': 'java',
          };
          if (extMap[result.extension]) {
            setLanguage(extMap[result.extension]);
          }
        }
        
        // Also save to persistent storage
        if (result.path) {
          const filename = result.path.split(/[/\\]/).pop();
          try {
            await saveFileToStorage(filename, result.content);
            await loadRecentFiles();
          } catch (error) {
            console.warn('Could not save to persistent storage:', error);
          }
        }
      }
    } catch (error) {
      alert(`Error opening file: ${error.message}`);
    }
  }, []);

  const handleSaveFile = useCallback(async () => {
    if (!code.trim()) {
      alert('No code to save.');
      return;
    }

    try {
      const extMap = {
        'c': '.c',
        'cpp': '.cpp',
        'python': '.py',
        'java': '.java',
      };
      const defaultPath = `untitled${extMap[language] || '.c'}`;
      
      const result = await saveFile(code, defaultPath);
      if (result.success && result.path) {
        const filename = result.path.split(/[/\\]/).pop();
        try {
          await saveFileToStorage(filename, code);
          await loadRecentFiles();
          // Show success message
          console.log('File saved:', filename);
        } catch (error) {
          console.warn('Could not save to persistent storage:', error);
        }
      }
    } catch (error) {
      alert(`Error saving file: ${error.message}`);
    }
  }, [code, language]);

  const handleSaveAsFile = useCallback(async () => {
    if (!code.trim()) {
      alert('No code to save.');
      return;
    }

    try {
      const extMap = {
        'c': '.c',
        'cpp': '.cpp',
        'python': '.py',
        'java': '.java',
      };
      const defaultPath = `untitled${extMap[language] || '.c'}`;
      
      const result = await saveFile(code, defaultPath);
      if (result.success && result.path) {
        const filename = result.path.split(/[/\\]/).pop();
        try {
          await saveFileToStorage(filename, code);
          await loadRecentFiles();
        } catch (error) {
          console.warn('Could not save to persistent storage:', error);
        }
      }
    } catch (error) {
      alert(`Error saving file: ${error.message}`);
    }
  }, [code, language]);

  const handleLoadRecentFile = useCallback(async (filename) => {
    try {
      const result = await loadFileFromStorage(filename);
      if (result.success && result.content) {
        setCode(result.content);
        // Detect language from extension
        const ext = filename.split('.').pop().toLowerCase();
        const extMap = {
          'c': 'c',
          'cpp': 'cpp',
          'py': 'python',
          'java': 'java',
        };
        if (extMap[ext]) {
          setLanguage(extMap[ext]);
        }
      }
    } catch (error) {
      alert(`Error loading file: ${error.message}`);
    }
  }, []);

  // Execution handlers
  const handleRunCode = useCallback(() => {
    if (!code.trim()) {
      alert('Please write some code before running.');
      return;
    }
    
    setTerminalOutput('');
    setOutput('');
    setError('');
    setIsExecuting(true);
    setIsRunning(true);
    setTerminalVisible(true);
    
    // Use WebSocket for interactive execution
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.executeCode(code, language);
    } else {
      // Fallback to regular API if WebSocket not available
      handleRunCodeAPI();
    }
  }, [code, language]);

  const handleRunCodeAPI = async () => {
    setIsExecuting(true);
    setIsRunning(true);
    try {
      const result = await runCode(code, language, null);
      setTerminalOutput(result.output || '');
      setError(result.error || '');
      setOutput(result.output || '');
      setExecutionTime(result.execution_time || 0);
      setTerminalVisible(true);
      
      setStats(prev => ({
        ...prev,
        totalRuns: prev.totalRuns + 1,
        successCount: result.success ? prev.successCount + 1 : prev.successCount,
        errorCount: result.error ? prev.errorCount + 1 : prev.errorCount,
      }));
    } catch (error) {
      setTerminalOutput(`[ERROR] ${error.message}\n`);
      setError(error.message);
      setTerminalVisible(true);
    } finally {
      setIsExecuting(false);
      setIsRunning(false);
    }
  };

  const handleCompileOnly = useCallback(async () => {
    if (!code.trim()) {
      alert('Please write some code before compiling.');
      return;
    }
    
    setTerminalOutput('');
    setTerminalVisible(true);
    setTerminalOutput('Compiling...\n');
    
    // For now, compile is part of run - in future can be separated
    alert('Compile-only mode coming soon. Use "Compile and Run" for now.');
  }, [code]);

  const handleCompileAndRun = useCallback(() => {
    handleRunCode();
  }, [handleRunCode]);

  // Terminal handlers
  const handleTerminalToggle = useCallback(() => {
    setTerminalVisible(prev => !prev);
  }, []);

  // AI Tutor handlers
  const handleAITutorToggle = useCallback(() => {
    setAITutorOpen(prev => !prev);
  }, []);

  return (
    <div className="app">
      <NavBar
        language={language}
        onLanguageChange={handleLanguageChange}
        onNewFile={handleNewFile}
        onOpenFile={handleOpenFile}
        onSaveFile={handleSaveFile}
        onSaveAsFile={handleSaveAsFile}
        recentFiles={recentFiles}
        onLoadRecentFile={handleLoadRecentFile}
        editorRef={editorRef.current}
        onTerminalToggle={handleTerminalToggle}
        terminalVisible={terminalVisible}
        onRunCode={handleRunCode}
        onCompileOnly={handleCompileOnly}
        onCompileAndRun={handleCompileAndRun}
        onAITutorToggle={handleAITutorToggle}
        aiTutorOpen={aiTutorOpen}
        currentView={currentView}
        onViewChange={setCurrentView}
      />

      {currentView === 'editor' && (
        <div className="app-content">
          <ResizableTerminal
            visible={terminalVisible}
            onClose={() => setTerminalVisible(false)}
            output={terminalOutput + (error ? '\n[ERROR] ' + error : '')}
            onExecute={handleTerminalExecute}
            isExecuting={isExecuting || isRunning}
            waitingForInput={waitingForInput}
            inputPrompt={inputPrompt}
          >
            <div className="editor-view">
              <div className="editor-container">
                <CodeEditor
                  code={code}
                  language={language}
                  onChange={handleCodeChange}
                  editorRef={editorRef}
                />
              </div>
            </div>
          </ResizableTerminal>
        </div>
      )}

      {currentView === 'dashboard' && (
        <Dashboard stats={stats} />
      )}

      <AITutorPanel
        isOpen={aiTutorOpen}
        onClose={() => setAITutorOpen(false)}
        code={code}
        language={language}
      />
    </div>
  );
}

export default App;
