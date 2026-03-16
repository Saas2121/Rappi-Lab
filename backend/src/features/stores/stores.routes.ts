import { Server } from '@hapi/hapi';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import {
  getAllStoresHandler,
  getStoreByIdHandler,
  getMyStoreHandler,
  toggleStoreStatusHandler,
} from './stores.controller';
import { getOrdersByStoreHandler } from '../orders/orders.controller';

export function registerStoresRoutes(server: Server) {
  server.route([
    // Cualquier usuario autenticado puede ver tiendas
    {
      method: 'GET',
      path: '/stores',
      options: {
        pre: [{ method: authenticate }],
      },
      handler: getAllStoresHandler,
    },
    {
      method: 'GET',
      path: '/stores/{id}',
      options: {
        pre: [{ method: authenticate }],
      },
      handler: getStoreByIdHandler,
    },
    // Solo el dueño de la tienda puede ver su tienda y sus órdenes
    {
      method: 'GET',
      path: '/stores/my',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('store') }],
      },
      handler: getMyStoreHandler,
    },
    {
      method: 'PATCH',
      path: '/stores/{id}/status',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('store') }],
      },
      handler: toggleStoreStatusHandler,
    },
    {
      method: 'GET',
      path: '/stores/{id}/orders',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('store') }],
      },
      handler: getOrdersByStoreHandler,
    },
  ]);
}