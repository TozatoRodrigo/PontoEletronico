import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app.tsx'
import './styles/index.css'
import { app, analytics } from './lib/firebase'

// Service Worker registration disabled for development
// Will be enabled in production build

// Log Firebase app and analytics instances
console.log('Firebase app initialized:', app);
console.log('Firebase analytics initialized:', analytics);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)