import { useState } from 'react';
import { api } from '../services/api';
import { saveSession } from '../utils/auth';
import { UserRole } from '../types';
import { Btn, Input, Alert } from '../components/UI';

interface Props {
  onLogin: () => void;
}

type View = 'login' | 'register';

const ROLES: { id: UserRole; icon: string; label: string }[] = [
  { id: 'consumer', icon: '🛒', label: 'Consumidor' },
  { id: 'store',    icon: '🏪', label: 'Tienda'     },
  { id: 'delivery', icon: '🛵', label: 'Repartidor'  },
];

export default function AuthPage({ onLogin }: Props) {
  const [view, setView]           = useState<View>('login');
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [loading, setLoading]     = useState(false);
  const [selectedRole, setRole]   = useState<UserRole | null>(null);

  // Login fields
  const [loginEmail, setLoginEmail]       = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regName, setRegName]           = useState('');
  const [regEmail, setRegEmail]         = useState('');
  const [regPassword, setRegPassword]   = useState('');
  const [regStore, setRegStore]         = useState('');

  function clear() { setError(''); setSuccess(''); }

  async function handleLogin() {
    clear();
    if (!loginEmail || !loginPassword) return setError('Completa todos los campos');
    setLoading(true);
    try {
      const data = await api.login({ email: loginEmail, password: loginPassword });
      saveSession(data.token, data.user);
      onLogin();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister() {
    clear();
    if (!regName || !regEmail || !regPassword) return setError('Completa nombre, email y contraseña');
    if (!selectedRole)                          return setError('Elige tu rol');
    if (selectedRole === 'store' && !regStore)  return setError('Escribe el nombre de tu tienda');
    setLoading(true);
    try {
      await api.register({
        name: regName, email: regEmail, password: regPassword,
        role: selectedRole, storeName: selectedRole === 'store' ? regStore : undefined,
      });
      setSuccess('¡Cuenta creada! Ahora inicia sesión.');
      setTimeout(() => { setView('login'); setSuccess(''); }, 1500);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: '40px 36px', width: '100%', maxWidth: 420,
      }}>
        {/* Logo */}
        <div style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28,
          color: 'var(--primary)', textAlign: 'center', marginBottom: 4,
        }}>🍔 RappiLab</div>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13, marginBottom: 28 }}>
          Ecosistema de entregas · Icesi DMI
        </p>

        <Alert type="error">{error}</Alert>
        <Alert type="success">{success}</Alert>

        {/* ===== LOGIN ===== */}
        {view === 'login' && (
          <>
            <Input label="Email"       type="email"    value={loginEmail}    onChange={e => setLoginEmail(e.target.value)}    placeholder="tu@email.com" />
            <Input label="Contraseña"  type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="••••••••" />
            <Btn full disabled={loading} onClick={handleLogin}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Btn>
            <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: 'var(--muted)' }}>
              ¿No tienes cuenta?{' '}
              <span onClick={() => { setView('register'); clear(); }}
                style={{ color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>
                Regístrate
              </span>
            </p>
          </>
        )}

        {/* ===== REGISTER ===== */}
        {view === 'register' && (
          <>
            <Input label="Nombre"      type="text"     value={regName}     onChange={e => setRegName(e.target.value)}     placeholder="Tu nombre" />
            <Input label="Email"       type="email"    value={regEmail}    onChange={e => setRegEmail(e.target.value)}    placeholder="tu@email.com" />
            <Input label="Contraseña"  type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="••••••••" />

            {/* Role selector */}
            <div style={{ marginBottom: 14 }}>
              <label style={{
                display: 'block', fontSize: 12, fontWeight: 600,
                color: 'var(--muted)', textTransform: 'uppercase',
                letterSpacing: '0.06em', marginBottom: 8,
              }}>Soy...</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                {ROLES.map(r => (
                  <div key={r.id} onClick={() => setRole(r.id)} style={{
                    border: `1.5px solid ${selectedRole === r.id ? 'var(--primary)' : 'var(--border)'}`,
                    background: selectedRole === r.id ? 'var(--primary-dim)' : 'var(--card2)',
                    borderRadius: 10, padding: '14px 8px', textAlign: 'center', cursor: 'pointer',
                    transition: 'border-color 0.15s, background 0.15s',
                  }}>
                    <span style={{ fontSize: 26, display: 'block', marginBottom: 6 }}>{r.icon}</span>
                    <span style={{
                      fontSize: 12, fontWeight: 700, textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: selectedRole === r.id ? 'var(--primary)' : 'var(--muted)',
                    }}>{r.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedRole === 'store' && (
              <Input label="Nombre de tu tienda" type="text" value={regStore}
                onChange={e => setRegStore(e.target.value)} placeholder="Ej: Burger House" />
            )}

            <Btn full disabled={loading} onClick={handleRegister}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </Btn>
            <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: 'var(--muted)' }}>
              ¿Ya tienes cuenta?{' '}
              <span onClick={() => { setView('login'); clear(); }}
                style={{ color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>
                Inicia sesión
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}