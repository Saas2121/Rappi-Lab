// utils/auth.js — manejo de sesión

export function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export function getSession() {
  return {
    token: localStorage.getItem('token'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  };
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function isLoggedIn() {
  return !!localStorage.getItem('token');
}

// Llama esto al inicio de cada página protegida
// Si no está logueado lo manda al login
export function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'index.html';
    return null;
  }
  return getSession();
}

// Redirige según el rol al iniciar sesión
export function redirectByRole(role) {
  const routes = {
    consumer: 'consumer.html',
    store:    'store.html',
    delivery: 'delivery.html',
  };
  window.location.href = routes[role] || 'index.html';
}