import { useState } from 'react';
import { isLoggedIn, getUser, clearSession } from './utils/auth';
import AuthPage     from './pages/AuthPage';
import ConsumerPage from './pages/ConsumerPage';
import StorePage    from './pages/StorePage';
import DeliveryPage from './pages/DeliveryPage';

export default function App() {
  // Guardamos el user en estado para que React re-renderice al hacer login
  const [user, setUser] = useState(getUser);

  function handleLogin() {
    // Releemos el user del localStorage (lo guardó AuthPage justo antes)
    const freshUser = getUser();
    setUser(freshUser);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  // No autenticado → login
  if (!user || !isLoggedIn()) {
    return <AuthPage onLogin={handleLogin} />;
  }

  // Redirige por rol
  if (user.role === 'consumer') return <ConsumerPage user={user} onLogout={handleLogout} />;
  if (user.role === 'store')    return <StorePage    user={user} onLogout={handleLogout} />;
  if (user.role === 'delivery') return <DeliveryPage user={user} onLogout={handleLogout} />;

  return (
    <div style={{ padding: 40, textAlign: 'center', color: 'var(--danger)' }}>
      Rol desconocido: {user.role}
      <br />
      <button onClick={handleLogout} style={{ marginTop: 16 }}>Salir</button>
    </div>
  );
}