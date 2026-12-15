import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Audience from './components/Audience';
import Features from './components/Features';
import Testimonials from './components/Testimonials';
import Pricing from './components/Pricing';
import Platforms from './components/Platforms';
import Faq from './components/Faq';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';
import AdminDashboard, { User } from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import AnnouncementPopup from './components/AnnouncementPopup';
import ConsoleSetup, { ConsoleSettings } from './components/ConsoleSetup';
import ConsoleOverlay from './components/ConsoleOverlay';
import StealthConsole from './components/StealthConsole';
import MockInterviewSetup from './components/MockInterviewSetup';
import MockInterview from './components/MockInterview';

export type Page = 'landing' | 'login' | 'admin' | 'userDashboard' | 'stealth';

export interface Announcement {
  id: number;
  message: string;
  status: 'Active' | 'Inactive' | 'Scheduled';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}


const initialUsers: User[] = [];

const initialAnnouncements: Announcement[] = [
    {
        id: 1,
        message: 'Welcome to Buzzer.io! We have launched new features for real-time translation. Check it out!',
        status: 'Active',
        startDate: '2024-01-01',
        endDate: '2025-12-31',
    }
];


const App: React.FC = () => {
  const [page, setPage] = useState<Page>('landing');
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const saved = localStorage.getItem('buzzer_announcements');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.length > 0 ? parsed : initialAnnouncements;
      }
      return initialAnnouncements;
    } catch (error) {
      console.error("Failed to parse announcements from localStorage", error);
      return initialAnnouncements;
    }
  });

  useEffect(() => {
    localStorage.setItem('buzzer_announcements', JSON.stringify(announcements));
  }, [announcements]);
  
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [activeAnnouncement, setActiveAnnouncement] = useState<Announcement | null>(null);
  
  // -- Session Management State --
  const [sessions, setSessions] = useState<ConsoleSettings[]>(() => {
    try {
      const saved = localStorage.getItem('buzzer_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to parse sessions from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('buzzer_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // -- User Management State --
  const [users, setUsers] = useState<User[]>(() => {
    try {
        const saved = localStorage.getItem('buzzer_users');
        // If nothing is saved, seed with initial users.
        if (saved) {
            const parsed = JSON.parse(saved);
            return parsed.length > 0 ? parsed : initialUsers;
        }
        return initialUsers;
    } catch (error) {
        console.error("Failed to parse users from localStorage", error);
        return initialUsers;
    }
  });

  useEffect(() => {
    localStorage.setItem('buzzer_users', JSON.stringify(users));
  }, [users]);


  const [consoleState, setConsoleState] = useState<'closed' | 'open'>('closed');
  const [consoleSettings, setConsoleSettings] = useState<ConsoleSettings | null>(null);

  // State to control the Add/Edit Session modal
  const [sessionFormState, setSessionFormState] = useState<{ mode: 'closed' | 'creating' | 'editing', session?: ConsoleSettings }>({ mode: 'closed' });

  // --- Mock Interview State ---
  const [mockSetupState, setMockSetupState] = useState<{ isOpen: boolean, session?: ConsoleSettings }>({ isOpen: false });
  const [mockInterviewState, setMockInterviewState] = useState<{ isActive: boolean, session?: ConsoleSettings, duration?: number }>({ isActive: false });


  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '');
      if (['landing', 'login', 'admin', 'userDashboard', 'stealth'].includes(hash) || hash === '') {
        setPage((hash || 'landing') as Page);
      }
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (page === 'landing' && sessionStorage.getItem('announcementSeen') !== 'true') {
      const now = new Date();
      now.setHours(0, 0, 0, 0); // For date-only comparison without timezones.

      const firstActive = announcements.find(ann => {
        if (ann.status !== 'Active') return false;
        
        // Adjust for timezone offset to compare dates correctly
        const startDate = ann.startDate ? new Date(new Date(ann.startDate).getTime() + new Date(ann.startDate).getTimezoneOffset() * 60000) : null;
        const endDate = ann.endDate ? new Date(new Date(ann.endDate).getTime() + new Date(ann.endDate).getTimezoneOffset() * 60000) : null;
        
        const isAfterStartDate = startDate ? now >= startDate : true;
        const isBeforeEndDate = endDate ? now <= endDate : true;

        return isAfterStartDate && isBeforeEndDate;
      });
      
      if (firstActive) {
        setActiveAnnouncement(firstActive);
        setShowAnnouncement(true);
        sessionStorage.setItem('announcementSeen', 'true');
      } else {
        setShowAnnouncement(false);
        setActiveAnnouncement(null);
      }
    } else {
      setShowAnnouncement(false);
    }
  }, [page, announcements]);

  const handleCreateAnnouncement = (newAnnouncement: Omit<Announcement, 'id'>) => {
    setAnnouncements(prev => [{ ...newAnnouncement, id: Date.now() }, ...prev]);
  };

  const handleUpdateAnnouncement = (updatedAnnouncement: Announcement) => {
    setAnnouncements(announcements.map(ann => ann.id === updatedAnnouncement.id ? updatedAnnouncement : ann));
  };
  
  const handleDeleteAnnouncement = (announcementId: number) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
        setAnnouncements(announcements.filter(ann => ann.id !== announcementId));
    }
  };

  const handleStartSession = (settings: ConsoleSettings) => {
    setConsoleSettings(settings);
    setConsoleState('open');
  };

  const handleCloseConsole = () => {
    setConsoleState('closed');
  };

  const handleSaveSession = (sessionData: ConsoleSettings) => {
    if ('id' in sessionData && sessionData.id) {
      // Editing existing session
      setSessions(sessions.map(s => s.id === sessionData.id ? sessionData : s));
    } else {
      // Creating new session
      setSessions([...sessions, { ...sessionData, id: Date.now() }]);
    }
    setSessionFormState({ mode: 'closed' });
  };

  const handleDeleteSession = (sessionId: number) => {
    if (window.confirm('Are you sure you want to delete this interview session?')) {
        setSessions(sessions.filter(s => s.id !== sessionId));
    }
  };

  // --- Mock Interview Handlers ---
  const handleOpenMockSetup = (session: ConsoleSettings) => {
    setMockSetupState({ isOpen: true, session });
  };
  
  const handleStartMockInterview = (duration: number) => {
    if (mockSetupState.session) {
      setMockInterviewState({
        isActive: true,
        session: mockSetupState.session,
        duration: duration,
      });
      setMockSetupState({ isOpen: false });
    }
  };

  const handleCloseMockInterview = () => {
    setMockInterviewState({ isActive: false });
  };


  // --- User Management Handlers ---
  const handleCreateUser = (newUser: Omit<User, 'id' | 'status'>) => {
      const userWithId: User = {
          ...newUser,
          id: Date.now(),
          status: 'Active',
      };
      setUsers(prevUsers => [userWithId, ...prevUsers]);
  };

  const handleDeleteUser = (userId: number) => {
      if (window.confirm('Are you sure you want to delete this user?')) {
          setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
      }
  };

  const handleUpdateUser = (updatedUser: User) => {
      setUsers(users.map(user => user.id === updatedUser.id ? updatedUser : user));
  };


  const renderPage = () => {
    switch (page) {
      case 'login':
        return <LoginPage users={users} />;
      case 'admin':
        return (
          <AdminDashboard 
            announcements={announcements} 
            onCreateAnnouncement={handleCreateAnnouncement}
            onUpdateAnnouncement={handleUpdateAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            users={users}
            onCreateUser={handleCreateUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
        );
      case 'userDashboard':
        return (
          <UserDashboard
            sessions={sessions}
            onScheduleInterview={() => setSessionFormState({ mode: 'creating' })}
            onEditSession={(session) => setSessionFormState({ mode: 'editing', session })}
            onDeleteSession={handleDeleteSession}
            onStartSession={handleStartSession}
            onStartMock={handleOpenMockSetup}
          />
        );
      case 'stealth':
        return <StealthConsole settings={null} initialMode="capture" onClose={() => window.location.hash = '/userDashboard'} />;
      case 'landing':
      default:
        return (
          <>
            <Hero />
            <Audience />
            <Features />
            <Testimonials />
            <Pricing />
            <Platforms />
            <Faq />
          </>
        );
    }
  };

  const showHeaderFooter = page !== 'stealth' && !mockInterviewState.isActive;
  const appBgClass = page === 'stealth' || mockInterviewState.isActive ? 'bg-[#2d2d2d]' : 'bg-gray-50';

  return (
    <div className={`font-sans antialiased text-buzzer-text ${appBgClass}`}>
      {showHeaderFooter && <Header
        page={page as any}
        onScheduleClick={page === 'userDashboard' ? () => setSessionFormState({ mode: 'creating' }) : undefined}
      />}

      {renderPage()}

      {showHeaderFooter && <Footer />}

      {showAnnouncement && activeAnnouncement && (
        <AnnouncementPopup
          message={activeAnnouncement.message}
          onClose={() => setShowAnnouncement(false)}
        />
      )}

      {(sessionFormState.mode === 'creating' || sessionFormState.mode === 'editing') && (
        <ConsoleSetup
          onSave={handleSaveSession}
          onClose={() => setSessionFormState({ mode: 'closed' })}
          initialData={sessionFormState.session}
        />
      )}

      {consoleState === 'open' && (
        <ConsoleOverlay
          settings={consoleSettings}
          onClose={handleCloseConsole}
        />
      )}

      {mockSetupState.isOpen && (
        <MockInterviewSetup
            onClose={() => setMockSetupState({ isOpen: false })}
            onStart={handleStartMockInterview}
        />
      )}

      {mockInterviewState.isActive && (
        <MockInterview
            settings={mockInterviewState.session!}
            durationInMinutes={mockInterviewState.duration!}
            onClose={handleCloseMockInterview}
        />
      )}
    </div>
  );
};

export default App;
