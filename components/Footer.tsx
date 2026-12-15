import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-buzzer-orange-light py-8">
      <div className="container mx-auto px-6 flex flex-col items-center text-center text-buzzer-subtext">
        <div className="mb-4">
           <span className="font-extrabold text-2xl tracking-wider text-buzzer-orange">BUZZER.IO</span>
        </div>
        <p>Buzzer ©2025. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;