import { Navigate, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import BoardPage from './pages/BoardPage';

function ProtectedRoute({ children }) {
  return localStorage.getItem('tasknest-user') ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('tasknest-user') || 'null')
  );

  useEffect(() => {
    const update = () =>
      setUser(JSON.parse(localStorage.getItem('tasknest-user') || 'null'));
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, []);

  const updateUser = (nextUser) => {
    localStorage.setItem('tasknest-user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('tasknest-user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/board' : '/login'} replace />} />
      <Route path="/login" element={<Login onLogin={setUser} />} />
      <Route path="/register" element={<Register onRegister={setUser} />} />
      <Route
        path="/board"
        element={
          <ProtectedRoute>
            <BoardPage user={user} onUpdateUser={updateUser} onLogout={logout} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
