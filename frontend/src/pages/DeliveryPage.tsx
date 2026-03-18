import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Order } from '../types';
import { Navbar, Tabs, Card, Badge, Btn, Modal, EmptyState, Spinner } from '../components/UI';

const TABS = [
  { id: 'available', label: 'Disponibles'  },
  { id: 'mine',      label: 'Mis entregas' },
];

const STATUS: Record<string, { label: string; color: string }> = {
  created:            { label: 'Creada',       color: 'gray'   },
  accepted_by_store:  { label: 'Preparando',    color: 'blue'   },
  ready_for_delivery: { label: 'Lista ✓',       color: 'green'  },
  taken_by_delivery:  { label: 'En camino 🛵',  color: 'orange' },
  delivered:          { label: 'Entregada ✓',   color: 'green'  },
  cancelled:          { label: 'Cancelada',     color: 'red'    },
};

export default function DeliveryPage({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [tab, setTab]             = useState('available');
  const [available, setAvailable] = useState<Order[]>([]);
  const [mine, setMine]           = useState<Order[]>([]);
  const [loading, setLoading]     = useState(false);
  const [detail, setDetail]       = useState<Order | null>(null);

  useEffect(() => { loadAvailable(); }, []);

  async function loadAvailable() {
    setLoading(true);
    try { setAvailable(await api.getAvailable()); }
    finally { setLoading(false); }
  }

  async function loadMine() {
    setLoading(true);
    try { setMine(await api.getMyDeliveries()); }
    finally { setLoading(false); }
  }

  function handleTabChange(id: string) {
    setTab(id);
    if (id === 'available') loadAvailable();
    if (id === 'mine')      loadMine();
  }

  async function openDetail(id: number) {
    const order = await api.getOrder(id);
    setDetail(order);
  }

  async function accept(id: number) {
    await api.acceptOrder(id);
    alert('✅ ¡Orden aceptada!');
    loadAvailable();
  }

  async function decline(id: number) {
    if (!confirm('¿Declinar esta entrega?')) return;
    await api.declineOrder(id);
    loadMine();
  }

  async function deliver(id: number) {
    if (!confirm('¿Confirmar que fue entregada?')) return;
    await api.deliverOrder(id);
    alert('✅ ¡Marcada como entregada!');
    setDetail(null);
    loadMine();
  }

  const fmt = (n: number) => Number(n).toLocaleString('es-CO');

  function OrderCard({ o, showAccept }: { o: Order; showAccept?: boolean }) {
    const s = STATUS[o.status] || { label: o.status, color: 'gray' };
    return (
      <Card style={{ marginBottom: 14, transition: 'border-color 0.15s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 10 }}>
          <div>
            <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17 }}>Orden #{o.id}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
              🏪 {(o as any).store_name}
              {(o as any).consumer_name && ` · 👤 ${(o as any).consumer_name}`}
            </div>
          </div>
          <Badge color={s.color}>{s.label}</Badge>
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>📍 {o.delivery_address}</div>
        <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 18, marginBottom: 12 }}>
          ${fmt(o.total)}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Btn variant="ghost" size="sm" onClick={() => openDetail(o.id)}>Ver detalle</Btn>
          {showAccept && <Btn variant="success" size="sm" onClick={() => accept(o.id)}>✓ Aceptar</Btn>}
          {!showAccept && o.status === 'taken_by_delivery' && (
            <>
              <Btn variant="success" size="sm" onClick={() => deliver(o.id)}>✓ Entregada</Btn>
              <Btn variant="danger"  size="sm" onClick={() => decline(o.id)}>Declinar</Btn>
            </>
          )}
        </div>
      </Card>
    );
  }

  return (
    <>
      <Navbar role="delivery" name={user.name} onLogout={onLogout} />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 16px' }}>
        <Tabs tabs={TABS} active={tab} onChange={handleTabChange} />

        {loading ? <Spinner /> : (
          <>
            {tab === 'available' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22 }}>Disponibles</h1>
                  <Btn variant="ghost" size="sm" onClick={loadAvailable}>↻ Actualizar</Btn>
                </div>
                {available.length === 0
                  ? <EmptyState icon="📭" message="No hay órdenes disponibles ahora" />
                  : available.map(o => <OrderCard key={o.id} o={o} showAccept />)
                }
              </>
            )}

            {tab === 'mine' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22 }}>Mis entregas</h1>
                  <Btn variant="ghost" size="sm" onClick={loadMine}>↻ Actualizar</Btn>
                </div>
                {mine.length === 0
                  ? <EmptyState icon="🛵" message="No has aceptado entregas aún" />
                  : mine.map(o => <OrderCard key={o.id} o={o} />)
                }
              </>
            )}
          </>
        )}
      </div>

      {/* Modal detalle */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Orden #${detail?.id}`}>
        {detail && (
          <>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>🏪 {(detail as any).store_name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>👤 {(detail as any).consumer_name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>📍 {detail.delivery_address}</div>

            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Items</p>
            <Card style={{ marginBottom: 16 }}>
              {(detail.items || []).map(i => (
                <div key={i.id} style={{
                  display: 'flex', justifyContent: 'space-between',
                  padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14,
                }}>
                  <span>{i.product_name} × {i.quantity}</span>
                  <span>${fmt(i.subtotal)}</span>
                </div>
              ))}
            </Card>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17 }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${fmt(detail.total)}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
              {detail.payment_method === 'cash' ? '💵 Efectivo' : '💳 Tarjeta'}
            </div>

            {detail.status === 'taken_by_delivery' && (
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <Btn variant="success" full onClick={() => deliver(detail.id)}>✓ Marcar entregada</Btn>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
}