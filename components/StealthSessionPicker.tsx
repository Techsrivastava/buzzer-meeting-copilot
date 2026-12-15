import React, { useState, useEffect } from 'react';
import { ConsoleSettings } from './ConsoleSetup';
import { StealthLogoIcon, BriefcaseIcon } from './icons/Icons';

interface StealthSessionPickerProps {
    onSelectSession: (session: ConsoleSettings) => void;
    onGoToDashboard: () => void;
}

const StealthSessionPicker: React.FC<StealthSessionPickerProps> = ({ onSelectSession, onGoToDashboard }) => {
    const [sessions, setSessions] = useState<ConsoleSettings[]>([]);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('buzzer_sessions');
            setSessions(saved ? JSON.parse(saved) : []);
        } catch (error) {
            console.error("Failed to load sessions from localStorage", error);
            setSessions([]);
        }
    }, []);

    return (
        <div className="h-screen w-screen flex flex-col items-center justify-center p-4 bg-[#2d2d2d] text-gray-300">
            <div className="w-full max-w-lg text-center">
                <div className="flex items-center justify-center gap-3 mb-6">
                    <StealthLogoIcon />
                    <h1 className="text-3xl font-bold text-buzzer-orange">Stealth Console</h1>
                </div>

                {sessions.length > 0 ? (
                    <>
                        <h2 className="text-xl font-semibold mb-4">Select an Interview Session to Start</h2>
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto p-2">
                            {sessions.map(session => (
                                <button 
                                    key={session.id}
                                    onClick={() => onSelectSession(session)}
                                    className="w-full text-left p-4 bg-[#404040] hover:bg-buzzer-orange rounded-lg transition-colors flex items-center gap-4"
                                >
                                    <BriefcaseIcon />
                                    <div>
                                        <p className="font-bold text-white">{session.interviewTitle}</p>
                                        <p className="text-sm text-gray-400">{session.company} - {session.primaryTechnology}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="p-8 bg-[#404040] rounded-lg">
                        <h2 className="text-xl font-semibold text-yellow-400 mb-3">No Sessions Found</h2>
                        <p className="text-gray-400 mb-6">
                            You need to schedule an interview in the main dashboard before launching the Stealth Console.
                        </p>
                        <button
                            onClick={onGoToDashboard}
                            className="bg-buzzer-orange text-white font-semibold px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-lg"
                        >
                            Go to Dashboard
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StealthSessionPicker;
