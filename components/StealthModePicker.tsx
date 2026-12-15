import React from 'react';
import { ConsoleSettings } from './ConsoleSetup';
import { StealthLogoIcon, ComputerDesktopIcon, DevicePhoneMobileIcon, ArrowLeftIcon } from './icons/Icons';

interface StealthModePickerProps {
    session: ConsoleSettings;
    onSelectMode: (mode: 'capture' | 'display') => void;
    onBack: () => void;
}

const ModeButton = ({ icon, title, description, onClick }: { icon: React.ReactNode, title: string, description: string, onClick: () => void }) => (
    <button
        onClick={onClick}
        className="w-full text-left p-6 bg-[#404040] hover:bg-buzzer-orange rounded-lg transition-colors flex flex-col items-center text-center gap-4"
    >
        {icon}
        <div>
            <p className="text-xl font-bold text-white">{title}</p>
            <p className="text-sm text-gray-400">{description}</p>
        </div>
    </button>
);


const StealthModePicker: React.FC<StealthModePickerProps> = ({ session, onSelectMode, onBack }) => {
    return (
        <div className="h-screen w-screen flex flex-col items-center justify-center p-4 bg-[#2d2d2d] text-gray-300">
            <div className="w-full max-w-lg text-center">
                <div className="flex items-center justify-center gap-3 mb-6">
                    <StealthLogoIcon />
                    <h1 className="text-3xl font-bold text-buzzer-orange">Choose Device Mode</h1>
                </div>

                <div className="p-4 mb-6 bg-gray-900/50 rounded-lg border border-gray-600">
                    <p className="font-semibold text-gray-200">{session.interviewTitle}</p>
                    <p className="text-sm text-gray-400">with {session.company}</p>
                </div>
                
                <h2 className="text-lg font-semibold mb-4">How are you using this device?</h2>

                <div className="space-y-4">
                    <ModeButton
                        icon={<ComputerDesktopIcon />}
                        title="Capture Device"
                        description="This device is in the meeting. It will use the microphone to listen and provide answers."
                        onClick={() => onSelectMode('capture')}
                    />
                    <ModeButton
                        icon={<DevicePhoneMobileIcon />}
                        title="Display Device"
                        description="This is a second screen (like a phone or tablet). It will discreetly show answers from the other device."
                        onClick={() => onSelectMode('display')}
                    />
                </div>
                
                 <button onClick={onBack} className="mt-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors mx-auto">
                    <ArrowLeftIcon />
                    Back to Session Select
                </button>
            </div>
        </div>
    );
};

export default StealthModePicker;
