import { getToken } from '../utils/auth';

// Cambia esta URL por la de tu backend en Vercel cuando lo despliegues
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:1234';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error en la petición');
  return data;
}

export const api = {
  // Auth
  register: (body: unknown) => request('POST', '/auth/register', body),
  login:    (body: unknown) => request<{ token: string; user: any }>('POST', '/auth/login', body),

  // Stores
  getStores:    ()         => request<any[]>('GET', '/stores'),
  getStore:     (id: number) => request<any>('GET', `/stores/${id}`),
  getMyStore:   ()         => request<any>('GET', '/stores/my'),
  toggleStatus: (id: number, isOpen: boolean) =>
    request<any>('PATCH', `/stores/${id}/status`, { isOpen }),

  // Products
  getProducts:   (storeId: number) => request<any[]>('GET', `/stores/${storeId}/products`),
  createProduct: (body: unknown)   => request<any>('POST', '/products', body),

  // Orders
  createOrder:     (body: unknown)   => request<any>('POST', '/orders', body),
  getMyOrders:     ()                => request<any[]>('GET', '/orders/my'),
  getStoreOrders:  (storeId: number) => request<any[]>('GET', `/stores/${storeId}/orders`),
  getAvailable:    ()                => request<any[]>('GET', '/orders/available'),
  getMyDeliveries: ()                => request<any[]>('GET', '/orders/my-deliveries'),
  getOrder:        (id: number)      => request<any>('GET', `/orders/${id}`),
  updateStatus:    (id: number, status: string) =>
    request('PATCH', `/orders/${id}/status`, { status }),
  acceptOrder:  (id: number) => request('PATCH', `/orders/${id}/accept`),
  declineOrder: (id: number) => request('PATCH', `/orders/${id}/decline`),
  deliverOrder: (id: number) => request('PATCH', `/orders/${id}/delivered`),
};