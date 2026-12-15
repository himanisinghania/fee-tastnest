import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'
import { BoardProvider } from './context/BoardContext'

createRoot(document.getElementById('root')).render(
  <BoardProvider>
    <App />
  </BoardProvider>,
)
