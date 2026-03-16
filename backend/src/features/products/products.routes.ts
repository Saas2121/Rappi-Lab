import { Server } from '@hapi/hapi';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import { getProductsByStoreHandler, createProductHandler } from './products.controller';

export function registerProductsRoutes(server: Server) {
  server.route([
    // Cualquier usuario autenticado puede ver productos de una tienda
    {
      method: 'GET',
      path: '/stores/{id}/products',
      options: {
        pre: [{ method: authenticate }],
      },
      handler: getProductsByStoreHandler,
    },
    // Solo el dueño de tienda puede crear productos
    {
      method: 'POST',
      path: '/products',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('store') }],
      },
      handler: createProductHandler,
    },
  ]);
}