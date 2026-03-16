const BASE_URL = 'http://localhost:1234';

function getToken() {
  return localStorage.getItem('token');
}

async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Error en la petición');
  return data;
}

export const api = {
  register: (body) => request('POST', '/auth/register', body),
  login:    (body) => request('POST', '/auth/login', body),

  getStores:  () => request('GET', '/stores'),
  getStore:   (id) => request('GET', `/stores/${id}`),
  getProducts:(id) => request('GET', `/stores/${id}/products`),

  createOrder: (body)  => request('POST', '/orders', body),
  getMyOrders: ()      => request('GET', '/orders/my'),
  getOrderById:(id)    => request('GET', `/orders/${id}`),
};