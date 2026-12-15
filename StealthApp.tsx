import React, { useState } from 'react';
import { ConsoleSettings } from './components/ConsoleSetup';
import StealthConsole from './components/StealthConsole';
import StealthSessionPicker from './components/StealthSessionPicker';
import StealthModePicker from './components/StealthModePicker';

const StealthApp: React.FC = () => {
  const [selectedSession, setSelectedSession] = useState<ConsoleSettings | null>(null);
  const [mode, setMode] = useState<'capture' | 'display' | null>(null);

  const handleSelectSession = (session: ConsoleSettings) => {
    setSelectedSession(session);
  };

  const handleSelectMode = (selectedMode: 'capture' | 'display') => {
    setMode(selectedMode);
  };

  const handleCloseConsole = () => {
    // Go back to session selection screen
    setSelectedSession(null);
    setMode(null);
  };

  const handleGoToDashboard = () => {
    // Attempt to focus the main window if it exists, otherwise open it.
    const mainAppWindow = window.opener;
    if (mainAppWindow) {
      mainAppWindow.focus();
    } else {
      // Fallback for when window.opener is not available
      window.open(window.location.origin, '_blank');
    }
    window.close();
  };


  if (!selectedSession) {
    return <StealthSessionPicker onSelectSession={handleSelectSession} onGoToDashboard={handleGoToDashboard} />;
  }

  if (!mode) {
    return <StealthModePicker onSelectMode={handleSelectMode} session={selectedSession} onBack={() => setSelectedSession(null)} />;
  }
  
  return <StealthConsole settings={selectedSession} initialMode={mode} onClose={handleCloseConsole} />;
};

export default StealthApp;