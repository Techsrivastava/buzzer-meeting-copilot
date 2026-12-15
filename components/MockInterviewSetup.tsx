import React, { useState } from 'react';
import { ClockIcon } from './icons/Icons';

interface MockInterviewSetupProps {
  onClose: () => void;
  onStart: (duration: number) => void;
}

const MockInterviewSetup: React.FC<MockInterviewSetupProps> = ({ onClose, onStart }) => {
  const [selectedDuration, setSelectedDuration] = useState<number>(15);
  const durations = [15, 30, 45];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-fade-in-up text-center">
        <div className="inline-block bg-indigo-100 p-3 rounded-full mb-4">
          <ClockIcon />
        </div>
        <h2 className="text-2xl font-bold text-buzzer-text mb-3">Mock Interview Setup</h2>
        <p className="text-buzzer-subtext mb-6">
          Select the duration for your practice session.
        </p>
        
        <div className="flex justify-center gap-4 mb-8">
          {durations.map(duration => (
            <button
              key={duration}
              onClick={() => setSelectedDuration(duration)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all text-lg ${
                selectedDuration === duration
                  ? 'bg-buzzer-orange text-white scale-110 shadow-lg'
                  : 'bg-gray-200 text-buzzer-subtext hover:bg-gray-300'
              }`}
            >
              {duration} min
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 text-buzzer-subtext font-semibold py-3 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onStart(selectedDuration)}
            className="flex-1 bg-indigo-500 text-white font-semibold py-3 rounded-lg hover:bg-indigo-600 transition-colors shadow-sm"
          >
            Start Mock Interview
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default MockInterviewSetup;
