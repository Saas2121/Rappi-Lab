import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import * as ordersController from './orders.controller';

const router = Router();

// POST /orders
router.post('/', authenticate, requireRole('consumer'), ordersController.createOrder);

// GET /orders/my  ← rutas estáticas ANTES que /:id
router.get('/my', authenticate, requireRole('consumer'), ordersController.getMyOrders);

// GET /orders/available
router.get('/available', authenticate, requireRole('delivery'), ordersController.getAvailableOrders);

// GET /orders/my-deliveries
router.get('/my-deliveries', authenticate, requireRole('delivery'), ordersController.getMyDeliveries);

// GET /orders/:id
router.get('/:id', authenticate, ordersController.getOrderById);

// PATCH /orders/:id/status  (store)
router.patch('/:id/status', authenticate, requireRole('store'), ordersController.updateOrderStatus);

// PATCH /orders/:id/accept  (delivery)
router.patch('/:id/accept', authenticate, requireRole('delivery'), ordersController.acceptOrder);

// PATCH /orders/:id/decline  (delivery)
router.patch('/:id/decline', authenticate, requireRole('delivery'), ordersController.declineOrder);

// PATCH /orders/:id/delivered  (delivery)
router.patch('/:id/delivered', authenticate, requireRole('delivery'), ordersController.markDelivered);

export default router;