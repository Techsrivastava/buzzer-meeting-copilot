import React from 'react';

// Dummy data for previous logins
const loginData = [
  { date: '2024-10-26 10:00 AM', ip: '192.168.1.1', device: 'Chrome on Windows' },
  { date: '2024-10-25 08:30 PM', ip: '10.0.0.5', device: 'Safari on macOS' },
  { date: '2024-10-24 11:15 AM', ip: '172.16.0.10', device: 'Chrome on Android' },
];

interface UserDashboardProps {
  isPldVisible: boolean;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ isPldVisible }) => {
  return (
    <main className="container mx-auto px-6 py-12 min-h-[calc(100vh-150px)]">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8">
        <h1 className="text-3xl font-bold text-buzzer-text">Welcome, User!</h1>
        <button 
          onClick={() => window.location.hash = '/stealth'}
          className="mt-4 md:mt-0 bg-buzzer-orange text-white font-semibold px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-lg text-center inline-block"
        >
          🚀 Launch Stealth Console
        </button>
      </div>
      
      {isPldVisible && (
        <div className="bg-white shadow-lg rounded-xl overflow-x-auto">
          <h2 className="text-xl font-bold text-buzzer-text p-6">Previous Login Data (PLD)</h2>
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-buzzer-subtext uppercase tracking-wider">
                <th className="px-5 py-3">Date & Time</th>
                <th className="px-5 py-3">IP Address</th>
                <th className="px-5 py-3">Device</th>
              </tr>
            </thead>
            <tbody>
              {loginData.map((login, index) => (
                <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-5 py-5 text-sm">
                    <p className="text-buzzer-text whitespace-no-wrap">{login.date}</p>
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <p className="text-buzzer-subtext whitespace-no-wrap">{login.ip}</p>
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <p className="text-buzzer-subtext whitespace-no-wrap">{login.device}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default UserDashboard;