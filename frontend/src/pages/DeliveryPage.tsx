import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { api } from '../services/api';
import { supabase } from '../services/supabase';
import { Order, LatLng, OrderStatus } from '../types';
import { Navbar, Tabs, Card, Badge, Btn, Modal, EmptyState, Spinner } from '../components/UI';

// Fix leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const destIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41],
});

const STEP = 0.00005; // ~5 metros

const TABS = [
  { id: 'available', label: 'Disponibles'  },
  { id: 'mine',      label: 'Mis entregas' },
];

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  [OrderStatus.CREATED]:     { label: 'Disponible',   color: 'orange' },
  [OrderStatus.IN_DELIVERY]: { label: 'En camino 🛵',  color: 'blue'   },
  [OrderStatus.DELIVERED]:   { label: 'Entregada ✓',   color: 'green'  },
};

// Componente para centrar el mapa cuando cambia la posición
function MapCenterUpdater({ position }: { position: LatLng }) {
  const map = useMap();
  useEffect(() => { map.setView([position.lat, position.lng]); }, [position]);
  return null;
}

export default function DeliveryPage({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [tab, setTab]               = useState('available');
  const [available, setAvailable]   = useState<Order[]>([]);
  const [mine, setMine]             = useState<Order[]>([]);
  const [loading, setLoading]       = useState(false);
  const [detail, setDetail]         = useState<Order | null>(null);

  // Lab 4: mapa activo cuando hay una orden en camino
  const [activeOrder, setActiveOrder]   = useState<Order | null>(null);
  const [position, setPosition]         = useState<LatLng>({ lat: 3.4516, lng: -76.5320 });
  const [mapOpen, setMapOpen]           = useState(false);
  const [deliveredMsg, setDeliveredMsg] = useState(false);

  // Throttle refs
  const throttleRef     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPosition = useRef<LatLng>(position);
  const channelRef      = useRef<any>(null);

  useEffect(() => { loadAvailable(); }, []);

  useEffect(() => {
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      if (throttleRef.current) clearTimeout(throttleRef.current);
    };
  }, []);

  // Lab 4: escucha de teclado cuando el mapa está abierto
  useEffect(() => {
    if (!mapOpen || !activeOrder) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      let { lat, lng } = pendingPosition.current;

      switch (e.key) {
        case 'ArrowUp':    lat += STEP; break;
        case 'ArrowDown':  lat -= STEP; break;
        case 'ArrowLeft':  lng -= STEP; break;
        case 'ArrowRight': lng += STEP; break;
        default: return;
      }

      // 1. Actualizar marcador en el mapa inmediatamente
      setPosition({ lat, lng });
      pendingPosition.current = { lat, lng };

      // 2. Broadcast inmediato a consumer vía Supabase
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'position-update',
          payload: { lat, lng },
        });
      }

      // 3. Throttle: actualizar backend máximo 1 vez por segundo
      if (throttleRef.current) return;

      throttleRef.current = setTimeout(async () => {
        const { lat: pLat, lng: pLng } = pendingPosition.current;
        try {
          const result = await api.updatePosition(activeOrder.id, pLat, pLng);
          if (result.arrived) {
            // Notificar al consumer que llegó
            if (channelRef.current) {
              channelRef.current.send({
                type: 'broadcast',
                event: 'order-delivered',
                payload: {},
              });
            }
            setDeliveredMsg(true);
            setTimeout(() => { setMapOpen(false); setDeliveredMsg(false); loadMine(); }, 3000);
          }
        } catch (err) {
          console.error('Error actualizando posición:', err);
        }
        throttleRef.current = null;
      }, 1000);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (throttleRef.current) { clearTimeout(throttleRef.current); throttleRef.current = null; }
    };
  }, [mapOpen, activeOrder]);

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
    setDetail(await api.getOrder(id));
  }

  async function accept(order: Order) {
  try {
    const updatedOrder = await api.acceptOrder(order.id) as Order; // esto ahora devuelve orden completa
    
    const initialPos: LatLng = { lat: 3.4516, lng: -76.5320 };
    setPosition(initialPos);
    pendingPosition.current = initialPos;
    setActiveOrder(updatedOrder);

      // Crear canal Supabase para broadcast
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      const channel = supabase.channel(`order:${order.id}`);
      channel.subscribe();
      channelRef.current = channel;

      setMapOpen(true);
      loadAvailable();
    } catch (e: any) {
      alert(e.message);
    }
  }

  async function decline(id: number) {
    if (!confirm('¿Declinar esta entrega?')) return;
    try { await api.declineOrder(id); loadMine(); }
    catch (e: any) { alert(e.message); }
  }

  const fmt = (n: number) => Number(n).toLocaleString('es-CO');

  function OrderCard({ o, showAccept }: { o: Order; showAccept?: boolean }) {
    const s = STATUS_LABELS[o.status] || { label: o.status, color: 'gray' };
    return (
      <Card style={{ marginBottom: 14 }}>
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
          {showAccept && (
            <Btn variant="success" size="sm" onClick={() => accept(o)}>✓ Aceptar</Btn>
          )}
          {!showAccept && o.status === OrderStatus.IN_DELIVERY && (
            <>
              <Btn variant="primary" size="sm" onClick={() => {
                setActiveOrder(o);
                setPosition({ lat: o.delivery_lat || 3.4516, lng: o.delivery_lng || -76.5320 });
                pendingPosition.current = { lat: o.delivery_lat || 3.4516, lng: o.delivery_lng || -76.5320 };
                if (channelRef.current) supabase.removeChannel(channelRef.current);
                const ch = supabase.channel(`order:${o.id}`);
                ch.subscribe();
                channelRef.current = ch;
                setMapOpen(true);
              }}>🗺️ Abrir mapa</Btn>
              <Btn variant="danger" size="sm" onClick={() => decline(o.id)}>Declinar</Btn>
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
                  ? <EmptyState icon="📭" message="No hay órdenes disponibles" />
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

      {/* ===== MAPA DE ENTREGA ===== */}
      <Modal open={mapOpen} onClose={() => {}} title={`Entregando Orden #${activeOrder?.id}`}>
        {deliveredMsg ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--success)' }}>¡Orden entregada!</div>
            <div style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8 }}>Cerrando mapa...</div>
          </div>
        ) : (
          <>
            <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#60A5FA' }}>
              🎮 Usa las teclas <strong>↑ ↓ ← →</strong> para moverte en el mapa
            </div>

            <MapContainer center={[position.lat, position.lng]} zoom={17} style={{ height: 380, width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapCenterUpdater position={position} />

              {/* Tu posición */}
              <Marker position={[position.lat, position.lng]}>
                <Popup>🛵 Tu posición</Popup>
              </Marker>

              {/* Destino del cliente */}
              {activeOrder?.dest_lat && (
                <Marker position={[activeOrder.dest_lat, activeOrder.dest_lng!]} icon={destIcon}>
                  <Popup>📍 Punto de entrega</Popup>
                </Marker>
              )}
            </MapContainer>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: 13, color: 'var(--muted)' }}>
              <span>Lat: {position.lat.toFixed(5)}</span>
              <span>Lng: {position.lng.toFixed(5)}</span>
            </div>

            <Btn variant="ghost" full style={{ marginTop: 16 }} onClick={() => {
              setMapOpen(false);
              if (throttleRef.current) { clearTimeout(throttleRef.current); throttleRef.current = null; }
            }}>
              Minimizar mapa
            </Btn>
          </>
        )}
      </Modal>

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
                <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                  <span>{i.product_name} × {i.quantity}</span>
                  <span>${fmt(i.subtotal)}</span>
                </div>
              ))}
            </Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17 }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${fmt(detail.total)}</span>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}