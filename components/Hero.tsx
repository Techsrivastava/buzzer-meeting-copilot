import React from 'react';

const Hero: React.FC = () => {
  return (
    <section className="bg-buzzer-orange-light">
      <div className="container mx-auto px-6 py-20 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="bg-white p-8 lg:p-12 rounded-2xl shadow-lg">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-buzzer-text leading-tight">
            Free Online Meeting Copilot for Everyone
          </h1>
          <p className="mt-6 text-lg text-buzzer-subtext">
            Buzzer helps you ace interviews, meetings, and live coding challenges with instant AI-powered hints, real-time translation, and stealth support.
          </p>
        </div>
        <div className="bg-buzzer-orange p-8 lg:p-12 rounded-2xl shadow-lg flex flex-col items-center justify-center min-h-[300px] lg:min-h-full">
           {/* Illustration of AI Robot Teacher */}
           <div className="w-full max-w-sm" role="img" aria-label="An illustration of an AI robot teaching a computer class.">
             <svg className="w-full h-auto text-white" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Screen */}
                <path d="M75 135 H 185 C 190.523 135 195 130.523 195 125 V 25 C 195 19.477 190.523 15 185 15 H 75 C 69.477 15 65 19.477 65 25 V 125 C 65 130.523 69.477 135 75 135 Z" stroke="currentColor" strokeWidth="4" fill="rgba(255,255,255,0.1)"/>
                
                {/* Screen Content */}
                <path d="M85 35 L 125 35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path d="M85 50 L 145 50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                
                {/* Chart on screen */}
                <rect x="85" y="70" width="20" height="40" rx="2" fill="currentColor" fillOpacity="0.3" />
                <rect x="115" y="85" width="20" height="25" rx="2" fill="currentColor" fillOpacity="0.3" />
                <rect x="145" y="60" width="20" height="50" rx="2" fill="currentColor" fillOpacity="0.3" />
                
                {/* Robot */}
                <circle cx="40" cy="50" r="20" stroke="currentColor" strokeWidth="4" />
                {/* Robot Eyes */}
                <circle cx="33" cy="47" r="3" fill="currentColor" />
                <circle cx="47" cy="47" r="3" fill="currentColor" />
                {/* Robot Body */}
                <rect x="25" y="70" width="30" height="40" rx="8" stroke="currentColor" strokeWidth="4" />
                {/* Robot Arm */}
                <path d="M55 80 C 65 75, 80 75, 90 90" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                {/* Pointer */}
                <path d="M85 85 L 93 90 L 85 95" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
             </svg>
           </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;