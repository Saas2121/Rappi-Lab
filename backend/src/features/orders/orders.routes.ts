import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import * as ordersController from './orders.controller';

const router = Router();

// POST /orders — consumer crea orden con destino en mapa
router.post('/', authenticate, requireRole('consumer'), ordersController.createOrder);

// Rutas estáticas ANTES que /:id
router.get('/my',            authenticate, requireRole('consumer'), ordersController.getMyOrders);
router.get('/available',     authenticate, requireRole('delivery'), ordersController.getAvailableOrders);
router.get('/my-deliveries', authenticate, requireRole('delivery'), ordersController.getMyDeliveries);

// GET /orders/:id
router.get('/:id', authenticate, ordersController.getOrderById);

// Lab 4: delivery acepta orden → "En entrega"
router.patch('/:id/accept', authenticate, requireRole('delivery'), ordersController.acceptOrder);

// Lab 4: delivery actualiza posición
router.patch('/:id/position', authenticate, requireRole('delivery'), ordersController.updatePosition);

// Delivery declina
router.patch('/:id/decline', authenticate, requireRole('delivery'), ordersController.declineOrder);

export default router;