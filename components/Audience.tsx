
import React from 'react';
import { BriefcaseIcon, UserGroupIcon, AcademicCapIcon, UsersIcon, ChatBubbleLeftRightIcon, ComputerDesktopIcon } from './icons/Icons';

interface AudienceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const AudienceCard: React.FC<AudienceCardProps> = ({ icon, title, description }) => (
  <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 text-center hover:shadow-xl transition-shadow duration-300">
    <div className="inline-block bg-buzzer-orange-light p-3 rounded-full mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-buzzer-text mb-2">{title}</h3>
    <p className="text-buzzer-subtext text-sm">{description}</p>
  </div>
);


const Audience: React.FC = () => {
  const audienceList = [
    {
      icon: <BriefcaseIcon />,
      title: 'Job Seekers',
      description: 'Crack interviews & coding challenges.',
    },
    {
      icon: <UserGroupIcon />,
      title: 'HR Managers',
      description: 'Hire smarter with AI insights.',
    },
    {
      icon: <AcademicCapIcon />,
      title: 'Students',
      description: 'Ace online assessments & interviews.',
    },
    {
      icon: <UsersIcon />,
      title: 'Consultants',
      description: 'Win clients with real-time support.',
    },
    {
      icon: <ChatBubbleLeftRightIcon />,
      title: 'Customer Support',
      description: 'Deliver instant, accurate responses.',
    },
    {
      icon: <ComputerDesktopIcon />,
      title: 'Remote Employees',
      description: 'Collaborate seamlessly in meetings.',
    }
  ];

  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-buzzer-text">Who is Buzzer for?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {audienceList.map((item) => (
            <AudienceCard key={item.title} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Audience;
