
import React from 'react';

const Platforms: React.FC = () => {
  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-buzzer-text">Supported Platforms & Languages</h2>
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 max-w-4xl mx-auto grid md:grid-cols-2 gap-8 text-center md:text-left">
          <div>
            <h3 className="text-xl font-bold text-buzzer-text mb-3">Platforms</h3>
            <p className="text-buzzer-subtext">Zoom, Google Meet, Microsoft Teams, WebEx, WhatsApp, Slack, Telegram, Discord, and more.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-buzzer-text mb-3">Languages</h3>
            <p className="text-buzzer-subtext">English, Arabic, Spanish, Chinese, German, French, Italian, Japanese, Korean, Portuguese, Russian, and more.</p>
          </div>
        </div>
        <p className="text-center mt-8 text-buzzer-subtext font-semibold">
          Real-time translation and seamless integration for all your meetings.
        </p>
      </div>
    </section>
  );
};

export default Platforms;
