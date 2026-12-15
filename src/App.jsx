import React, { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import BoardPage from './pages/BoardPage'

const ProtectedRoute = ({ children }) => {
  let savedUser = localStorage.getItem('tasknest-user')
  if (!savedUser) {
    return <Navigate to={'/login'} replace />
  } else {
    return children
  }
}

const App = () => {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('tasknest-user') || 'null')
  )

  useEffect(() => {
    function handleStorageUpdate() {
      setUser(JSON.parse(localStorage.getItem('tasknest-user') || 'null'))
    }
    window.addEventListener('storage', handleStorageUpdate)
    return () => window.removeEventListener('storage', handleStorageUpdate)
  }, [])

  function updateUser(nextUser) {
    localStorage.setItem('tasknest-user', JSON.stringify(nextUser))
    setUser(nextUser)
  }

  function logout() {
    localStorage.removeItem('tasknest-user')
    setUser(null)
    window.location.href = '/login'
  }

  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Navigate to={user ? '/board' : '/login'} replace />} />
          <Route path='/login' element={<Login onLogin={setUser} />} />
          <Route path='/register' element={<Register onRegister={setUser} />} />
          <Route
            path='/board'
            element={
              <ProtectedRoute>
                <BoardPage user={user} onUpdateUser={updateUser} onLogout={logout} />
              </ProtectedRoute>
            }
          />
          <Route path='*' element={<Navigate to={'/'} replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
