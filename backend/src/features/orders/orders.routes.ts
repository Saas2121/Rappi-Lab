import { Server } from '@hapi/hapi';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import {
  createOrderHandler,
  getMyOrdersHandler,
  getAvailableOrdersHandler,
  getMyDeliveriesHandler,
  getOrderByIdHandler,
  acceptOrderHandler,
  declineOrderHandler,
  updateOrderStatusHandler,
  markDeliveredHandler,
} from './orders.controller';

export function registerOrdersRoutes(server: Server) {
  server.route([
    // Consumer crea una orden
    {
      method: 'POST',
      path: '/orders',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('consumer') }],
      },
      handler: createOrderHandler,
    },
    // Consumer ve sus órdenes
    {
      method: 'GET',
      path: '/orders/my',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('consumer') }],
      },
      handler: getMyOrdersHandler,
    },
    // Delivery ve órdenes disponibles
    {
      method: 'GET',
      path: '/orders/available',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('delivery') }],
      },
      handler: getAvailableOrdersHandler,
    },
    // Delivery ve sus órdenes aceptadas
    {
      method: 'GET',
      path: '/orders/my-deliveries',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('delivery') }],
      },
      handler: getMyDeliveriesHandler,
    },
    // Detalle de una orden (cualquier usuario autenticado)
    {
      method: 'GET',
      path: '/orders/{id}',
      options: {
        pre: [{ method: authenticate }],
      },
      handler: getOrderByIdHandler,
    },
    // Delivery acepta una orden
    {
      method: 'PATCH',
      path: '/orders/{id}/accept',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('delivery') }],
      },
      handler: acceptOrderHandler,
    },
    // Store cambia el estado de una orden
    {
      method: 'PATCH',
      path: '/orders/{id}/status',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('store') }],
      },
      handler: updateOrderStatusHandler,
    },
    // Delivery rechaza una orden
    {
      method: 'PATCH',
      path: '/orders/{id}/decline',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('delivery') }],
      },
      handler: declineOrderHandler,
    },
    // Delivery marca la orden como entregada
    {
      method: 'PATCH',
      path: '/orders/{id}/delivered',
      options: {
        pre: [{ method: authenticate }, { method: requireRole('delivery') }],
      },
      handler: markDeliveredHandler,
    },
  ]);
}