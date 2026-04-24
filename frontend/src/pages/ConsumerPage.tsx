import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { api } from '../services/api';
import { supabase } from '../services/supabase';
import { Store, Product, Order, CartItem, LatLng, OrderStatus } from '../types';
import { Navbar, Card, Badge, Btn, Input, Select, Modal, EmptyState, Spinner, Alert } from '../components/UI';

// Fix leaflet default icon (problema conocido con Vite)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const deliveryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41],
});

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  [OrderStatus.CREATED]:     { label: 'Recibido',    color: 'orange' },
  [OrderStatus.IN_DELIVERY]: { label: 'En camino 🛵', color: 'blue'   },
  [OrderStatus.DELIVERED]:   { label: 'Entregado ✓',  color: 'green'  },
};

type View = 'stores' | 'detail' | 'orders' | 'tracking';

// Componente para capturar click en el mapa al seleccionar destino
function DestinationPicker({ onPick }: { onPick: (ll: LatLng) => void }) {
  useMapEvents({
    click(e) { onPick({ lat: e.latlng.lat, lng: e.latlng.lng }); },
  });
  return null;
}

export default function ConsumerPage({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [view, setView]           = useState<View>('stores');
  const [stores, setStores]       = useState<Store[]>([]);
  const [store, setStore]         = useState<Store | null>(null);
  const [products, setProducts]   = useState<Product[]>([]);
  const [orders, setOrders]       = useState<Order[]>([]);
  const [cart, setCart]           = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen]   = useState(false);
  const [address, setAddress]     = useState('');
  const [payment, setPayment]     = useState<'cash' | 'card'>('cash');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  // Lab 4: destino seleccionado en mapa
  const [destination, setDestination] = useState<LatLng | null>(null);

  // Lab 4: tracking en tiempo real
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [deliveryPos, setDeliveryPos]     = useState<LatLng | null>(null);
  const [arrived, setArrived]             = useState(false);
  const channelRef = useRef<any>(null);

  useEffect(() => { loadStores(); }, []);

  // Limpiar canal de Supabase al desmontar
  useEffect(() => {
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, []);

  async function loadStores() {
    setLoading(true);
    setError('');
    try { setStores(await api.getStores()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function openStore(s: Store) {
    setStore(s); setCart([]); setDestination(null); setView('detail');
    try { setProducts(await api.getProducts(s.id)); }
    catch (e: any) { setError(e.message); }
  }

  async function loadOrders() {
    setView('orders');
    try { setOrders(await api.getMyOrders()); }
    catch (e: any) { setError(e.message); }
  }

  function addToCart(p: Product) {
    setCart(prev => {
      const ex = prev.find(i => i.productId === p.id);
      if (ex) return prev.map(i => i.productId === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { productId: p.id, name: p.name, price: Number(p.price), quantity: 1 }];
    });
  }

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  async function placeOrder() {
    if (!address.trim()) return setCheckoutError('Escribe tu dirección');
    if (!destination)    return setCheckoutError('Selecciona el punto de entrega en el mapa');
    setCheckoutError('');
    try {
      await api.createOrder({
        storeId:         store!.id,
        deliveryAddress: address,
        paymentMethod:   payment,
        destLat:         destination.lat,
        destLng:         destination.lng,
        items:           cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
      });
      setCart([]); setDestination(null); setCartOpen(false);
      alert('✅ ¡Pedido creado!');
      loadOrders();
    } catch (e: any) { setCheckoutError(e.message); }
  }

  // Lab 4: abrir tracking de una orden
  function openTracking(order: Order) {
    setTrackingOrder(order);
    setDeliveryPos(
      order.delivery_lat && order.delivery_lng
        ? { lat: order.delivery_lat, lng: order.delivery_lng }
        : null
    );
    setArrived(order.status === OrderStatus.DELIVERED);
    setView('tracking');

    // Suscribirse al canal de Supabase Broadcast
    if (channelRef.current) supabase.removeChannel(channelRef.current);

    const channel = supabase.channel(`order:${order.id}`);
    channel
      .on('broadcast', { event: 'position-update' }, (msg: any) => {
        setDeliveryPos(msg.payload);
      })
      .on('broadcast', { event: 'order-delivered' }, () => {
        setArrived(true);
      })
      .subscribe();

    channelRef.current = channel;
  }

  const fmt = (n: number) => Number(n).toLocaleString('es-CO');

  // Centro por defecto: Cali, Colombia
  const defaultCenter: [number, number] = [3.4516, -76.5320];

  return (
    <>
      <Navbar role="consumer" name={user.name} onLogout={onLogout} />

      {/* ===== TIENDAS ===== */}
      {view === 'stores' && (
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24 }}>Tiendas</h1>
            <Btn variant="ghost" size="sm" onClick={loadOrders}>📦 Mis órdenes</Btn>
          </div>
          {error && <Alert type="error">{error}</Alert>}
          {loading ? <Spinner /> : stores.length === 0
            ? <EmptyState icon="🏪" message="No hay tiendas disponibles" />
            : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
                {stores.map(s => (
                  <div key={s.id} onClick={() => openStore(s)} style={{
                    background: 'var(--card)', border: '1px solid var(--border)',
                    borderRadius: 12, padding: 20, cursor: 'pointer',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                  >
                    <div style={{ fontSize: 36, marginBottom: 12 }}>🏪</div>
                    <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17, marginBottom: 8 }}>{s.name}</div>
                    <Badge color={s.is_open ? 'green' : 'red'}>{s.is_open ? '● Abierta' : '● Cerrada'}</Badge>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}

      {/* ===== DETALLE TIENDA ===== */}
      {view === 'detail' && store && (
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 16px' }}>
          <span onClick={() => { setView('stores'); setError(''); }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 20 }}>
            ← Volver a tiendas
          </span>
          <Card style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 44 }}>🏪</span>
              <div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 20 }}>{store.name}</div>
                <div style={{ marginTop: 6 }}>
                  <Badge color={store.is_open ? 'green' : 'red'}>{store.is_open ? '● Abierta' : '● Cerrada'}</Badge>
                </div>
              </div>
            </div>
          </Card>

          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>Productos</p>
          {products.length === 0
            ? <EmptyState icon="🍽️" message="Esta tienda no tiene productos" />
            : (
              <Card>
                {products.map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 32 }}>🍽️</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{p.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{p.description}</div>
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 16, whiteSpace: 'nowrap' }}>${fmt(p.price)}</span>
                    <Btn size="sm" disabled={!p.is_available} onClick={() => addToCart(p)}>
                      {p.is_available ? '+' : 'Agotado'}
                    </Btn>
                  </div>
                ))}
              </Card>
            )
          }

          {cart.length > 0 && (
            <div onClick={() => setCartOpen(true)} style={{
              position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
              background: 'var(--primary)', color: 'var(--white)', padding: '14px 28px',
              borderRadius: 100, display: 'flex', alignItems: 'center', gap: 16,
              cursor: 'pointer', fontWeight: 700, fontSize: 14,
              boxShadow: '0 8px 32px rgba(255,91,46,0.35)', zIndex: 200, whiteSpace: 'nowrap',
            }}>
              🛒 {cartCount} item{cartCount !== 1 ? 's' : ''} · ${fmt(cartTotal)}
            </div>
          )}
        </div>
      )}

      {/* ===== MIS ÓRDENES ===== */}
      {view === 'orders' && (
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 16px' }}>
          <span onClick={() => setView('stores')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 20 }}>
            ← Volver a tiendas
          </span>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 24, marginBottom: 24 }}>Mis órdenes</h1>
          {orders.length === 0
            ? <EmptyState icon="📦" message="No tienes órdenes todavía" />
            : orders.map(o => {
                const s = STATUS_LABELS[o.status] || { label: o.status, color: 'gray' };
                return (
                  <Card key={o.id} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 10 }}>
                      <div>
                        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17 }}>Orden #{o.id}</div>
                        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{o.store_name}</div>
                      </div>
                      <Badge color={s.color}>{s.label}</Badge>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>📍 {o.delivery_address}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                        {o.payment_method === 'cash' ? '💵 Efectivo' : '💳 Tarjeta'}
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 17 }}>${fmt(o.total)}</span>
                    </div>
                    {/* Botón de tracking si ya fue aceptada */}
                    {o.status === OrderStatus.IN_DELIVERY && (
                      <Btn size="sm" style={{ marginTop: 12 }} onClick={() => openTracking(o)}>
                        🗺️ Ver en mapa
                      </Btn>
                    )}
                  </Card>
                );
              })
          }
        </div>
      )}

      {/* ===== TRACKING EN TIEMPO REAL ===== */}
      {view === 'tracking' && trackingOrder && (
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '28px 16px' }}>
          <span onClick={() => { setView('orders'); if (channelRef.current) supabase.removeChannel(channelRef.current); }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 20 }}>
            ← Mis órdenes
          </span>

          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22, marginBottom: 16 }}>
            Seguimiento — Orden #{trackingOrder.id}
          </h1>

          {/* Notificación de llegada */}
          {arrived && (
            <div style={{
              background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)',
              borderRadius: 10, padding: '16px 20px', marginBottom: 20,
              color: 'var(--success)', fontWeight: 700, fontSize: 16, textAlign: 'center',
            }}>
              🎉 ¡Tu repartidor ha llegado! La orden fue entregada.
            </div>
          )}

          <Card style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{trackingOrder.store_name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>📍 {trackingOrder.delivery_address}</div>
              </div>
              <Badge color={arrived ? 'green' : 'blue'}>{arrived ? 'Entregado ✓' : 'En camino 🛵'}</Badge>
            </div>
          </Card>

          {/* Mapa de tracking */}
          <MapContainer
            center={
              deliveryPos
                ? [deliveryPos.lat, deliveryPos.lng]
                : trackingOrder.dest_lat
                ? [trackingOrder.dest_lat, trackingOrder.dest_lng!]
                : [3.4516, -76.5320]
            }
            zoom={16}
            style={{ height: 400, width: '100%' }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {/* Marcador del destino */}
            {trackingOrder.dest_lat && (
              <Marker position={[trackingOrder.dest_lat, trackingOrder.dest_lng!]}>
                <Popup>📍 Tu punto de entrega</Popup>
              </Marker>
            )}

            {/* Marcador del repartidor */}
            {deliveryPos && (
              <Marker position={[deliveryPos.lat, deliveryPos.lng]} icon={deliveryIcon}>
                <Popup>🛵 Repartidor</Popup>
              </Marker>
            )}
          </MapContainer>

          {!deliveryPos && (
            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 12, textAlign: 'center' }}>
              Esperando que el repartidor inicie su recorrido...
            </p>
          )}
        </div>
      )}

      {/* ===== MODAL CARRITO + SELECCIÓN DE DESTINO ===== */}
      <Modal open={cartOpen} onClose={() => setCartOpen(false)} title="Tu pedido">
        {cart.map(i => (
          <div key={i.productId} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14,
          }}>
            <span>{i.name} × {i.quantity}</span>
            <span>${fmt(i.price * i.quantity)}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <span>Total</span>
          <span style={{ color: 'var(--primary)' }}>${fmt(cartTotal)}</span>
        </div>

        <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <Input label="Dirección de entrega" value={address}
            onChange={e => setAddress(e.target.value)} placeholder="Calle 5 # 3-20, Cali" />
          <Select label="Método de pago" value={payment} onChange={(e: any) => setPayment(e.target.value)}>
            <option value="cash">💵 Efectivo</option>
            <option value="card">💳 Tarjeta</option>
          </Select>

          {/* Lab 4: selección de destino en mapa */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              📍 Selecciona tu punto de entrega (click en el mapa)
            </label>
            {destination && (
              <p style={{ fontSize: 12, color: 'var(--success)', marginBottom: 8 }}>
                ✓ Punto seleccionado: {destination.lat.toFixed(5)}, {destination.lng.toFixed(5)}
              </p>
            )}
            <MapContainer center={defaultCenter} zoom={14} style={{ height: 220, width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <DestinationPicker onPick={setDestination} />
              {destination && (
                <Marker position={[destination.lat, destination.lng]}>
                  <Popup>Tu punto de entrega</Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </div>

        <Alert type="error">{checkoutError}</Alert>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <Btn variant="ghost" style={{ flex: 1 }} onClick={() => setCartOpen(false)}>Cancelar</Btn>
          <Btn style={{ flex: 2 }} onClick={placeOrder}>Hacer pedido</Btn>
        </div>
      </Modal>
    </>
  );
}