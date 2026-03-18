import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Store, Product, Order, CartItem } from '../types';
import { Navbar, Card, Badge, Btn, Input, Select, Modal, EmptyState, Spinner, Alert } from '../components/UI';

const STATUS: Record<string, { label: string; color: string }> = {
  created:            { label: 'Recibido',        color: 'orange' },
  accepted_by_store:  { label: 'Preparando',       color: 'blue'   },
  ready_for_delivery: { label: 'Listo para envío', color: 'blue'   },
  taken_by_delivery:  { label: 'En camino 🛵',     color: 'blue'   },
  delivered:          { label: 'Entregado ✓',      color: 'green'  },
  cancelled:          { label: 'Cancelado',        color: 'red'    },
};

type View = 'stores' | 'detail' | 'orders';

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

  useEffect(() => { loadStores(); }, []);

  async function loadStores() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getStores();
      setStores(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function openStore(s: Store) {
    setStore(s);
    setCart([]);
    setView('detail');
    try {
      const prods = await api.getProducts(s.id);
      setProducts(prods);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function loadOrders() {
    setView('orders');
    try {
      const data = await api.getMyOrders();
      setOrders(data);
    } catch (e: any) {
      setError(e.message);
    }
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
    setCheckoutError('');
    try {
      await api.createOrder({
        storeId: store!.id,
        deliveryAddress: address,
        paymentMethod: payment,
        items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
      });
      setCart([]);
      setCartOpen(false);
      alert('✅ ¡Pedido creado!');
      loadOrders();
    } catch (e: any) {
      setCheckoutError(e.message);
    }
  }

  const fmt = (n: number) => Number(n).toLocaleString('es-CO');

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
          {loading ? <Spinner /> : stores.length === 0 ? (
            <EmptyState icon="🏪" message="No hay tiendas disponibles aún" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
              {stores.map(s => (
                <div
                  key={s.id}
                  onClick={() => openStore(s)}
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    padding: 20,
                    cursor: 'pointer',
                    transition: 'border-color 0.15s, transform 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🏪</div>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17, marginBottom: 8 }}>
                    {s.name}
                  </div>
                  <Badge color={s.is_open ? 'green' : 'red'}>
                    {s.is_open ? '● Abierta' : '● Cerrada'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== DETALLE TIENDA ===== */}
      {view === 'detail' && store && (
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 16px' }}>
          <span
            onClick={() => { setView('stores'); setError(''); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              color: 'var(--muted)', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', marginBottom: 20,
            }}
          >← Volver a tiendas</span>

          <Card style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 44 }}>🏪</span>
              <div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 20 }}>{store.name}</div>
                <div style={{ marginTop: 6 }}>
                  <Badge color={store.is_open ? 'green' : 'red'}>
                    {store.is_open ? '● Abierta' : '● Cerrada'}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          <p style={{
            fontSize: 12, fontWeight: 700, color: 'var(--muted)',
            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16,
          }}>Productos</p>

          {products.length === 0
            ? <EmptyState icon="🍽️" message="Esta tienda no tiene productos aún" />
            : (
              <Card>
                {products.map(p => (
                  <div key={p.id} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    padding: '14px 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: 32 }}>🍽️</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{p.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{p.description}</div>
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 16, whiteSpace: 'nowrap' }}>
                      ${fmt(p.price)}
                    </span>
                    <Btn size="sm" disabled={!p.is_available} onClick={() => addToCart(p)}>
                      {p.is_available ? '+' : 'Agotado'}
                    </Btn>
                  </div>
                ))}
              </Card>
            )
          }

          {/* Cart pill */}
          {cart.length > 0 && (
            <div
              onClick={() => setCartOpen(true)}
              style={{
                position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
                background: 'var(--primary)', color: 'var(--white)',
                padding: '14px 28px', borderRadius: 100,
                display: 'flex', alignItems: 'center', gap: 16,
                cursor: 'pointer', fontWeight: 700, fontSize: 14,
                boxShadow: '0 8px 32px rgba(255,91,46,0.35)', zIndex: 200, whiteSpace: 'nowrap',
              }}
            >
              🛒 {cartCount} item{cartCount !== 1 ? 's' : ''} · ${fmt(cartTotal)}
            </div>
          )}
        </div>
      )}

      {/* ===== MIS ÓRDENES ===== */}
      {view === 'orders' && (
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 16px' }}>
          <span
            onClick={() => setView('stores')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              color: 'var(--muted)', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', marginBottom: 20,
            }}
          >← Volver a tiendas</span>

          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 24, marginBottom: 24 }}>
            Mis órdenes
          </h1>

          {orders.length === 0
            ? <EmptyState icon="📦" message="No tienes órdenes todavía" />
            : orders.map(o => {
                const s = STATUS[o.status] || { label: o.status, color: 'gray' };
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
                      <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 17 }}>
                        ${fmt(o.total)}
                      </span>
                    </div>
                  </Card>
                );
              })
          }
        </div>
      )}

      {/* ===== MODAL CARRITO ===== */}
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
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          fontWeight: 700, fontSize: 17, marginTop: 14,
          paddingTop: 14, borderTop: '1px solid var(--border)',
        }}>
          <span>Total</span>
          <span style={{ color: 'var(--primary)' }}>${fmt(cartTotal)}</span>
        </div>

        <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <Input
            label="Dirección de entrega"
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="Calle 5 # 3-20, Cali"
          />
          <Select label="Método de pago" value={payment} onChange={(e: any) => setPayment(e.target.value)}>
            <option value="cash">💵 Efectivo</option>
            <option value="card">💳 Tarjeta</option>
          </Select>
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