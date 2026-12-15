
import React from 'react';
import { ArrowPathIcon, CommandLineIcon, CodeBracketIcon, GlobeAltIcon, WindowIcon, ComputerDesktopIcon, RectangleGroupIcon, LanguageIcon, ClockIcon } from './icons/Icons';


interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => (
  <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 text-center hover:shadow-xl transition-shadow duration-300">
    <div className="inline-block bg-buzzer-orange-light p-3 rounded-full mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-buzzer-orange mb-2">{title}</h3>
    <p className="text-buzzer-subtext text-sm">{description}</p>
  </div>
);


const Features: React.FC = () => {
  const featuresList = [
    {
      icon: <ArrowPathIcon />,
      title: 'Live Interview Assistance',
      description: 'Get hints and support during job interviews, live!',
    },
    {
      icon: <CommandLineIcon />,
      title: 'HR Assistant & Meeting Copilot',
      description: 'Enhance HR workflows and meetings with AI-powered insights.',
    },
    {
      icon: <CodeBracketIcon />,
      title: 'Live Coding Cracker',
      description: 'Ace technical interviews with real-time coding help.',
    },
    {
      icon: <GlobeAltIcon />,
      title: 'Real-Time Meeting Translator',
      description: 'Translate conversations instantly across 12+ languages.',
    },
    {
      icon: <WindowIcon />,
      title: 'Chrome Extension Copilot',
      description: 'Overlay assistant in your browser—no tab switching needed.',
    },
    {
      icon: <ComputerDesktopIcon />,
      title: 'Stealth Console / Secondary Screen',
      description: 'Get hints on a separate screen—never disrupt your main interface.',
    },
     {
      icon: <RectangleGroupIcon />,
      title: 'Multi-platform Support',
      description: 'Works with Zoom, Google Meet, Teams, WebEx, WhatsApp, Slack, Telegram, Discord, and more.',
    },
    {
      icon: <LanguageIcon />,
      title: 'Language Support',
      description: 'Supports 12+ languages: English, Arabic, Spanish, Chinese, German, and more.',
    },
    {
      icon: <ClockIcon />,
      title: 'Session History & Analytics',
      description: 'Track usage, hints, session logs, and after-session metrics.',
    }
  ];

  return (
    <section className="py-20 lg:py-24 bg-buzzer-orange-light">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-buzzer-text">Key Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresList.map((item) => (
            <FeatureCard key={item.title} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
