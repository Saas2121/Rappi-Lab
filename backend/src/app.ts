import Hapi from '@hapi/hapi';
import dotenv from 'dotenv';

import { registerAuthRoutes } from './features/auth/auth.routes';
import { registerStoresRoutes } from './features/stores/stores.routes';
import { registerProductsRoutes } from './features/products/products.routes';
import { registerOrdersRoutes } from './features/orders/orders.routes';

dotenv.config();

export async function createServer() {
  const server = Hapi.server({
    port: process.env.PORT || 3000,
    host: '0.0.0.0',
    routes: {
      cors: {
        origin: ['*'],
      },
    },
  });

  registerAuthRoutes(server);
  registerStoresRoutes(server);
  registerProductsRoutes(server);
  registerOrdersRoutes(server);

  server.route({
    method: 'GET',
    path: '/health',
    options: { auth: false },
    handler: () => ({ status: 'ok', timestamp: new Date().toISOString() }),
  });

  return server;
}