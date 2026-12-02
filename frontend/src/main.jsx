import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast' // NAYA

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster 
      position="top-right"
      toastOptions={{
        style: {
          background: '#10213e',
          color: '#fff',
          borderRadius: '12px',
          fontWeight: 'bold',
        },
      }}
    />
  </React.StrictMode>,
)