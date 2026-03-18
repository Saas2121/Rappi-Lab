import { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

// ---- Button ----
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'success' | 'danger';
  size?: 'sm' | 'md';
  full?: boolean;
}

export function Btn({ variant = 'primary', size = 'md', full, children, style, ...props }: BtnProps) {
  const base: React.CSSProperties = {
    padding:       size === 'sm' ? '6px 14px' : '10px 20px',
    fontSize:      size === 'sm' ? 12 : 14,
    fontWeight:    600,
    fontFamily:    'Inter, sans-serif',
    border:        'none',
    borderRadius:  8,
    cursor:        props.disabled ? 'not-allowed' : 'pointer',
    opacity:       props.disabled ? 0.4 : 1,
    width:         full ? '100%' : undefined,
    transition:    'opacity 0.15s',
    ...({
      primary: { background: 'var(--primary)',  color: 'var(--white)' },
      ghost:   { background: 'transparent',     color: 'var(--muted)', border: '1px solid var(--border)' },
      success: { background: 'var(--success)',   color: '#0F0F0F', fontWeight: 700 },
      danger:  { background: 'var(--danger)',    color: 'var(--white)' },
    }[variant]),
    ...style,
  };
  return <button style={base} {...props}>{children}</button>;
}

// ---- Input ----
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, style, ...props }: InputProps) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label style={{
          display: 'block', fontSize: 12, fontWeight: 600,
          color: 'var(--muted)', textTransform: 'uppercase',
          letterSpacing: '0.06em', marginBottom: 6,
        }}>{label}</label>
      )}
      <input style={{
        width: '100%', padding: '11px 14px',
        background: 'var(--card2)', border: '1.5px solid var(--border)',
        borderRadius: 8, fontSize: 14, fontFamily: 'Inter, sans-serif',
        color: 'var(--text)', outline: 'none',
        ...style,
      }} {...props} />
    </div>
  );
}

// ---- Select ----
export function Select({ label, children, ...props }: any) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label style={{
          display: 'block', fontSize: 12, fontWeight: 600,
          color: 'var(--muted)', textTransform: 'uppercase',
          letterSpacing: '0.06em', marginBottom: 6,
        }}>{label}</label>
      )}
      <select style={{
        width: '100%', padding: '11px 14px',
        background: 'var(--card2)', border: '1.5px solid var(--border)',
        borderRadius: 8, fontSize: 14, fontFamily: 'Inter, sans-serif',
        color: 'var(--text)', outline: 'none',
      }} {...props}>{children}</select>
    </div>
  );
}

// ---- Card ----
export function Card({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: 20, ...style,
    }}>{children}</div>
  );
}

// ---- Badge ----
const badgeStyles: Record<string, React.CSSProperties> = {
  green:  { background: 'rgba(34,197,94,0.12)',  color: 'var(--success)' },
  red:    { background: 'rgba(239,68,68,0.12)',  color: 'var(--danger)'  },
  orange: { background: 'var(--primary-dim)',    color: 'var(--primary)' },
  gray:   { background: 'var(--border)',          color: 'var(--muted)'   },
  blue:   { background: 'rgba(59,130,246,0.12)', color: '#60A5FA'        },
};

export function Badge({ color = 'gray', children }: { color?: string; children: ReactNode }) {
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: 100,
      fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
      letterSpacing: '0.05em', ...badgeStyles[color],
    }}>{children}</span>
  );
}

// ---- Alert ----
export function Alert({ type = 'error', children }: { type?: 'error' | 'success'; children: ReactNode }) {
  if (!children) return null;
  return (
    <div style={{
      padding: '12px 14px', borderRadius: 8, fontSize: 13,
      marginBottom: 16, lineHeight: 1.4,
      ...(type === 'error'
        ? { background: 'rgba(239,68,68,0.12)', color: '#FCA5A5', border: '1px solid rgba(239,68,68,0.2)' }
        : { background: 'rgba(34,197,94,0.12)',  color: '#86EFAC', border: '1px solid rgba(34,197,94,0.2)' }
      ),
    }}>{children}</div>
  );
}

// ---- Navbar ----
export function Navbar({ role, name, onLogout }: { role: string; name: string; onLogout: () => void }) {
  const roleLabel: Record<string, string> = { consumer: 'Consumidor', store: 'Tienda', delivery: 'Repartidor' };
  return (
    <nav style={{
      background: 'var(--card)', borderBottom: '1px solid var(--border)',
      padding: '0 28px', height: 58, display: 'flex',
      alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: 'var(--primary)' }}>
        🍔 RappiLab
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{
          fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
          letterSpacing: '0.08em', padding: '3px 10px', borderRadius: 100,
          background: 'var(--primary-dim)', color: 'var(--primary)',
        }}>{roleLabel[role] || role}</span>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>{name}</span>
        <Btn variant="ghost" size="sm" onClick={onLogout}>Salir</Btn>
      </div>
    </nav>
  );
}

// ---- Tabs ----
export function Tabs({ tabs, active, onChange }: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 2, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          padding: '10px 20px', background: 'transparent',
          border: 'none', borderBottom: `2px solid ${active === t.id ? 'var(--primary)' : 'transparent'}`,
          color: active === t.id ? 'var(--primary)' : 'var(--muted)',
          fontSize: 13, fontWeight: 600, cursor: 'pointer',
          fontFamily: 'Inter, sans-serif', textTransform: 'uppercase',
          letterSpacing: '0.05em', marginBottom: -1, transition: 'color 0.15s',
        }}>{t.label}</button>
      ))}
    </div>
  );
}

// ---- Modal ----
export function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title?: string; children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 300, padding: 16,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: 32, width: '100%', maxWidth: 480,
        maxHeight: '90vh', overflowY: 'auto',
      }} onClick={e => e.stopPropagation()}>
        {title && (
          <div style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 20,
          }}>{title}</div>
        )}
        {children}
      </div>
    </div>
  );
}

// ---- Empty state ----
export function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--muted)' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>{icon}</div>
      <p style={{ fontSize: 15 }}>{message}</p>
    </div>
  );
}

// ---- Spinner ----
export function Spinner() {
  return <p style={{ color: 'var(--muted)', padding: 20 }}>Cargando...</p>;
}