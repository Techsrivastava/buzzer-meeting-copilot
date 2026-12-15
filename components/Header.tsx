import React from 'react';

type Page = 'landing' | 'login' | 'admin' | 'userDashboard';

interface HeaderProps {
  page: Page;
  onScheduleClick?: () => void;
}

const Logo: React.FC = () => (
    <a href="#/" className="font-extrabold text-2xl tracking-wider text-buzzer-orange no-underline">
        BUZZER.IO
    </a>
);

const Header: React.FC<HeaderProps> = ({ page, onScheduleClick }) => {
  // Login Page Header
  if (page === 'login') {
    return (
      <header className="py-8">
        <div className="container mx-auto px-4 text-center">
            <Logo />
        </div>
      </header>
    );
  }

  // Admin Page Header
  if (page === 'admin') {
    return (
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Logo />
            <span className="ml-4 font-semibold text-buzzer-subtext border-l-2 pl-4">Admin Panel</span>
          </div>
          <button onClick={() => window.location.hash = '/'} className="bg-gray-200 text-buzzer-subtext font-semibold px-5 py-2 rounded-lg hover:bg-gray-300 transition-colors no-underline">
            Logout
          </button>
        </div>
      </header>
    );
  }
  
    // User Dashboard Header
  if (page === 'userDashboard') {
    return (
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Logo />
          <nav className="flex items-center gap-6">
            <button onClick={onScheduleClick} className="text-buzzer-subtext font-medium hover:text-buzzer-orange transition-colors bg-transparent border-none cursor-pointer p-0">
              Schedule Interview
            </button>
            <button onClick={() => window.location.hash = '/'} className="bg-gray-200 text-buzzer-subtext font-semibold px-5 py-2 rounded-lg hover:bg-gray-300 transition-colors no-underline">
              Logout
            </button>
          </nav>
        </div>
      </header>
    );
  }

  // Default (Landing Page) Header
  const navLinks = [
    { name: 'Pricing', href: '#pricing' },
    { name: 'FAQ', href: '#faq' }
  ];
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Logo />
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a key={link.name} href={link.href} className="text-buzzer-subtext font-medium hover:text-buzzer-orange transition-colors">
                {link.name}
              </a>
            ))}
          </nav>
          <button onClick={() => window.location.hash = '/login'} className="bg-buzzer-orange text-white font-semibold px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm no-underline text-center">
            Login
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;