import React from 'react';

interface AnnouncementPopupProps {
  message: string;
  onClose: () => void;
}

const AnnouncementPopup: React.FC<AnnouncementPopupProps> = ({ message, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-fade-in-up">
        <div className="text-center">
            <div className="inline-block bg-buzzer-orange-light p-3 rounded-full mb-4">
                 <svg className="w-8 h-8 text-buzzer-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.34 1.87c.23-.46.8-.62 1.26-.38.47.24.63.8.39 1.26l-2.88 5.75A2.25 2.25 0 0010.5 12h3a2.25 2.25 0 002.04-1.25l2.88-5.75c.24-.47.8-.63 1.26-.39.46.24.62.8.38 1.26l-2.88 5.75a2.25 2.25 0 01-2.04 1.25h-3a2.25 2.25 0 01-2.04-1.25L5.66 3.99a1.5 1.5 0 012.89-.86l1.79 3.57" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75V3.75m0 9V21.75m-4.5-9H3.75m16.5 0H12" />
                </svg>
            </div>
            <h2 className="text-2xl font-bold text-buzzer-text mb-3">A Quick Announcement!</h2>
            <p className="text-buzzer-subtext mb-6">
              {message}
            </p>
            <button
              onClick={onClose}
              className="w-full bg-buzzer-orange text-white font-semibold py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
            >
              Got it, thanks!
            </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AnnouncementPopup;
