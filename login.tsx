import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// This ensures that when login.html is loaded directly, the App router knows to render the login page.
// We use replace to avoid polluting the browser history.
if (!window.location.hash) {
  window.location.replace('#/login');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
