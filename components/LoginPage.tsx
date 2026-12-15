import React, { useState } from 'react';
import { User, UserRole } from './AdminDashboard';

type Tab = 'user' | 'admin';

interface LoginFormProps {
  tab: Tab;
  users: User[];
}

const LoginForm: React.FC<LoginFormProps> = ({ tab, users }) => {
  const isUser = tab === 'user';
  const targetPageHash = isUser ? '/userDashboard' : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = users.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      if (foundUser.status === 'Inactive') {
        setError('Your account is inactive. Please contact an administrator.');
        return;
      }
      
      const expectedRoleForTab: UserRole = isUser ? 'User' : 'Admin';

      if (foundUser.role !== expectedRoleForTab) {
        setError(`Invalid credentials for this login type. Please try the other login tab.`);
        return;
      }

      setError('');
      window.location.hash = targetPageHash;
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <div className="mb-4">
        <label className="block text-buzzer-subtext text-sm font-bold mb-2" htmlFor={`${tab}-email`}>
          Email
        </label>
        <input 
          className="shadow appearance-none border rounded w-full py-2 px-3 text-buzzer-text leading-tight focus:outline-none focus:shadow-outline" 
          id={`${tab}-email`} 
          type="email" 
          placeholder="contact@example.com" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="mb-6">
        <label className="block text-buzzer-subtext text-sm font-bold mb-2" htmlFor={`${tab}-password`}>
          Password
        </label>
        <input 
          className="shadow appearance-none border rounded w-full py-2 px-3 text-buzzer-text mb-3 leading-tight focus:outline-none focus:shadow-outline" 
          id={`${tab}-password`} 
          type="password" 
          placeholder="******************" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
         {error && <p className="text-red-500 text-xs italic">{error}</p>}
      </div>
      <div className="flex items-center justify-between">
        <button
          type="submit"
          className="w-full bg-buzzer-orange hover:bg-orange-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline text-center no-underline cursor-pointer"
        >
          {`Login as ${isUser ? 'User' : 'Admin'}`}
        </button>
      </div>
    </form>
  );
};

interface LoginPageProps {
    users: User[];
}

const LoginPage: React.FC<LoginPageProps> = ({ users }) => {
  const [activeTab, setActiveTab] = useState<Tab>('user');

  return (
    <main className="flex flex-col items-center justify-center font-sans px-4 pb-8">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-2xl rounded-2xl px-8 pt-6 pb-8 mb-4">
          <div className="mb-4 border-b border-gray-200">
            <ul className="flex flex-wrap -mb-px text-sm font-medium text-center">
              <li className="mr-2">
                <button
                  onClick={() => setActiveTab('user')}
                  className={`inline-block p-4 rounded-t-lg border-b-2 ${activeTab === 'user' ? 'text-buzzer-orange border-buzzer-orange' : 'border-transparent hover:text-gray-600 hover:border-gray-300'}`}
                >
                  User Login
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`inline-block p-4 rounded-t-lg border-b-2 ${activeTab === 'admin' ? 'text-buzzer-orange border-buzzer-orange' : 'border-transparent hover:text-gray-600 hover:border-gray-300'}`}
                >
                  Admin Login
                </button>
              </li>
            </ul>
          </div>

          <LoginForm tab={activeTab} users={users} />
        </div>
        <p className="text-center text-gray-500 text-xs">
          &copy;2025 Buzzer.io. All rights reserved.
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
