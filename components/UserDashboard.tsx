import React from 'react';
import { ConsoleSettings } from './ConsoleSetup';
import { BriefcaseIcon, CodeBracketIcon, SparklesIcon, MicrophoneIcon } from './icons/Icons';

interface SessionCardProps {
  session: ConsoleSettings;
  onStart: (session: ConsoleSettings) => void;
  onEdit: (session: ConsoleSettings) => void;
  onDelete: (id: number) => void;
  onStartMock: (session: ConsoleSettings) => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ session, onStart, onEdit, onDelete, onStartMock }) => (
  <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex flex-col justify-between">
    <div>
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-buzzer-orange-light p-3 rounded-full">
          <BriefcaseIcon />
        </div>
        <div>
          <h3 className="text-xl font-bold text-buzzer-text">{session.interviewTitle}</h3>
          <p className="text-buzzer-subtext">{session.company}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-4">
        <CodeBracketIcon />
        <p className="text-sm font-semibold text-buzzer-text">{session.primaryTechnology}</p>
      </div>
      <div className="flex flex-wrap gap-2 mb-6">
        {session.keywords.slice(0, 4).map(keyword => (
          <span key={keyword} className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
            {keyword}
          </span>
        ))}
      </div>
    </div>
    <div className="border-t pt-4 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
         <button
          onClick={() => onStart(session)}
          className="flex-1 bg-buzzer-orange text-white font-semibold px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm text-center"
        >
          Launch Copilot
        </button>
        <button
          onClick={() => onStartMock(session)}
          className="flex-1 bg-indigo-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-indigo-600 transition-colors shadow-sm text-center flex items-center justify-center gap-2"
        >
          <MicrophoneIcon />
          Start Mock
        </button>
      </div>
       <div className="flex items-center justify-end gap-2 mt-1">
        <button onClick={() => onEdit(session)} className="text-sm font-semibold text-buzzer-subtext hover:text-buzzer-text p-2">Edit</button>
        <button onClick={() => onDelete(session.id)} className="text-sm font-semibold text-red-500 hover:text-red-700 p-2">Delete</button>
       </div>
    </div>
  </div>
);


interface UserDashboardProps {
  sessions: ConsoleSettings[];
  onScheduleInterview: () => void;
  onEditSession: (session: ConsoleSettings) => void;
  onDeleteSession: (id: number) => void;
  onStartSession: (session: ConsoleSettings) => void;
  onStartMock: (session: ConsoleSettings) => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ sessions, onScheduleInterview, onEditSession, onDeleteSession, onStartSession, onStartMock }) => {
  return (
    <main className="container mx-auto px-6 py-12 min-h-[calc(100vh-150px)]">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8">
        <h1 className="text-3xl font-bold text-buzzer-text">Your Interviews</h1>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <button
            onClick={onScheduleInterview}
            className="bg-indigo-500 text-white font-semibold px-5 py-2 rounded-lg hover:bg-indigo-600 transition-colors shadow-sm text-center inline-block"
          >
            + Schedule New Interview
          </button>
          <button
            onClick={() => window.location.hash = '/stealth'}
            className="bg-buzzer-orange text-white font-semibold px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm text-center inline-block"
          >
            🚀 Launch Stealth
          </button>
        </div>
      </div>

      {sessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map(session => (
            <SessionCard
              key={session.id}
              session={session}
              onStart={onStartSession}
              onEdit={onEditSession}
              onDelete={onDeleteSession}
              onStartMock={onStartMock}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="inline-block bg-buzzer-orange-light p-4 rounded-full mb-4">
            <SparklesIcon />
          </div>
          <h2 className="text-2xl font-bold text-buzzer-text">No interviews scheduled yet!</h2>
          <p className="text-buzzer-subtext mt-2 mb-6 max-w-md mx-auto">
            Click 'Schedule New Interview' to pre-configure your sessions. This will save your resume, JD, and keywords so you can launch the console with one click.
          </p>
          <button
            onClick={onScheduleInterview}
            className="bg-buzzer-orange text-white font-semibold px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-lg"
          >
            Schedule Your First Interview
          </button>
        </div>
      )}
    </main>
  );
};

export default UserDashboard;