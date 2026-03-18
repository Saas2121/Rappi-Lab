import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Navbar, Tabs, Card, Badge, Btn, Input, Alert, EmptyState, Spinner } from '../components/UI';

const TABS = [
  { id: 'overview',  label: 'Mi Tienda'  },
  { id: 'products',  label: 'Productos'  },
  { id: 'orders',    label: 'Órdenes'    },
];

const STATUS: Record<string, { label: string; color: string }> = {
  created:            { label: 'Nueva',           color: 'orange' },
  accepted_by_store:  { label: 'Aceptada',         color: 'green'  },
  ready_for_delivery: { label: 'Lista para envío', color: 'green'  },
  taken_by_delivery:  { label: 'En camino',        color: 'gray'   },
  delivered:          { label: 'Entregada',        color: 'gray'   },
  cancelled:          { label: 'Cancelada',        color: 'red'    },
};

export default function StorePage({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [tab, setTab]               = useState('overview');
  const [store, setStore]           = useState<any>(null);
  const [products, setProducts]     = useState<any[]>([]);
  const [orders, setOrders]         = useState<any[]>([]);
  const [loadingStore, setLoadingStore]     = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingOrders, setLoadingOrders]   = useState(false);

  // Product form
  const [prodName, setProdName]   = useState('');
  const [prodDesc, setProdDesc]   = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodError, setProdError] = useState('');

  useEffect(() => { loadStore(); }, []);

  async function loadStore() {
    try {
      const s = await api.getMyStore();
      setStore(s);
    } catch (e: any) {
      console.error(e.message);
    } finally {
      setLoadingStore(false);
    }
  }

  async function loadProducts() {
    if (!store) return;
    setLoadingProducts(true);
    setProducts([]);
    try {
      const data = await api.getProducts(store.id);
      setProducts(data);
    } catch (e: any) {
      console.error(e.message);
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadOrders() {
    if (!store) return;
    setLoadingOrders(true);
    setOrders([]);
    try {
      const data = await api.getStoreOrders(store.id);
      setOrders(data);
    } catch (e: any) {
      console.error(e.message);
    } finally {
      setLoadingOrders(false);
    }
  }

  function handleTabChange(id: string) {
    setTab(id);
    if (id === 'products') loadProducts();
    if (id === 'orders')   loadOrders();
  }

  async function toggleStatus(e: React.ChangeEvent<HTMLInputElement>) {
    const isOpen = e.target.checked;
    try {
      const updated = await api.toggleStatus(store.id, isOpen);
      setStore({ ...store, is_open: updated.is_open });
    } catch (e: any) {
      console.error(e.message);
    }
  }

  async function createProduct() {
    setProdError('');
    if (!prodName || !prodPrice) return setProdError('Nombre y precio son obligatorios');
    try {
      await api.createProduct({ name: prodName, description: prodDesc, price: parseFloat(prodPrice) });
      setProdName(''); setProdDesc(''); setProdPrice('');
      loadProducts();
    } catch (e: any) {
      setProdError(e.message);
    }
  }

  async function changeStatus(orderId: number, status: string) {
    try {
      await api.updateStatus(orderId, status);
      loadOrders();
    } catch (e: any) {
      console.error(e.message);
    }
  }

  const fmt = (n: number) => Number(n).toLocaleString('es-CO');

  return (
    <>
      <Navbar role="store" name={user.name} onLogout={onLogout} />
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 16px' }}>
        <Tabs tabs={TABS} active={tab} onChange={handleTabChange} />

        {/* ===== OVERVIEW ===== */}
        {tab === 'overview' && (
          loadingStore ? <Spinner /> : !store ? (
            <p style={{ color: 'var(--danger)' }}>No se encontró tu tienda</p>
          ) : (
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22 }}>{store.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Propietario: {user.name}</div>
                </div>
                {/* Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                    {store.is_open ? 'Abierta' : 'Cerrada'}
                  </span>
                  <label style={{ position: 'relative', display: 'inline-block', width: 50, height: 27 }}>
                    <input type="checkbox" checked={store.is_open} onChange={toggleStatus}
                      style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{
                      position: 'absolute', cursor: 'pointer', inset: 0,
                      background: store.is_open ? 'var(--primary)' : 'var(--border)',
                      borderRadius: 27, transition: '.25s',
                    }}>
                      <span style={{
                        position: 'absolute', width: 19, height: 19, borderRadius: '50%',
                        background: 'white', top: 4,
                        left: store.is_open ? 27 : 4, transition: '.25s',
                      }} />
                    </span>
                  </label>
                </div>
              </div>
            </Card>
          )
        )}

        {/* ===== PRODUCTOS ===== */}
        {tab === 'products' && (
          <>
            <Card style={{ marginBottom: 20 }}>
              <p style={{
                fontSize: 12, fontWeight: 700, color: 'var(--muted)',
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16,
              }}>Crear producto</p>
              <Alert type="error">{prodError}</Alert>
              <Input label="Nombre"      value={prodName}  onChange={e => setProdName(e.target.value)}  placeholder="Hamburguesa clásica" />
              <Input label="Descripción" value={prodDesc}  onChange={e => setProdDesc(e.target.value)}  placeholder="Pan, carne, queso..." />
              <Input label="Precio COP"  value={prodPrice} onChange={e => setProdPrice(e.target.value)} placeholder="15000" type="number" />
              <Btn onClick={createProduct}>+ Crear producto</Btn>
            </Card>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <p style={{
                fontSize: 12, fontWeight: 700, color: 'var(--muted)',
                textTransform: 'uppercase', letterSpacing: '0.06em',
              }}>Mis productos</p>
              <Btn variant="ghost" size="sm" onClick={loadProducts}>↻ Actualizar</Btn>
            </div>

            {loadingProducts ? <Spinner /> : products.length === 0 ? (
              <EmptyState icon="🍽️" message="No tienes productos aún" />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
                {products.map(p => (
                  <Card key={p.id}>
                    <div style={{ fontSize: 30, marginBottom: 10 }}>🍽️</div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{p.name}</div>
                    <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 10 }}>{p.description || '—'}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 17 }}>${fmt(p.price)}</span>
                      <Badge color={p.is_available ? 'green' : 'red'}>
                        {p.is_available ? 'Disponible' : 'Agotado'}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== ÓRDENES ===== */}
        {tab === 'orders' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Btn variant="ghost" size="sm" onClick={loadOrders}>↻ Actualizar</Btn>
            </div>

            {loadingOrders ? <Spinner /> : orders.length === 0 ? (
              <EmptyState icon="📋" message="Sin órdenes todavía" />
            ) : (
              <Card>
                {orders.map(o => {
                  const s = STATUS[o.status] || { label: o.status, color: 'gray' };
                  return (
                    <div key={o.id} style={{
                      padding: '16px 0', borderBottom: '1px solid var(--border)',
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'flex-start', gap: 12,
                    }}>
                      <div>
                        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17 }}>
                          Orden #{o.id}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                          {o.consumer_name} · ${fmt(o.total)}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--muted)' }}>📍 {o.delivery_address}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                        <Badge color={s.color}>{s.label}</Badge>
                        {o.status === 'created' && (
                          <Btn size="sm" onClick={() => changeStatus(o.id, 'accepted_by_store')}>
                            Aceptar
                          </Btn>
                        )}
                        {o.status === 'accepted_by_store' && (
                          <Btn size="sm" variant="ghost" onClick={() => changeStatus(o.id, 'ready_for_delivery')}>
                            Marcar lista
                          </Btn>
                        )}
                      </div>
                    </div>
                  );
                })}
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
}