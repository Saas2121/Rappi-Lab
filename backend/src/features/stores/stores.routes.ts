import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import * as storesController from './stores.controller';

const router = Router();

// GET /stores
router.get('/', authenticate, storesController.getAllStores);

// GET /stores/my  — debe ir ANTES de /stores/:id
router.get('/my', authenticate, requireRole('store'), storesController.getMyStore);

// GET /stores/:id
router.get('/:id', authenticate, storesController.getStoreById);

// PATCH /stores/:id/status
router.patch('/:id/status', authenticate, requireRole('store'), storesController.toggleStoreStatus);

export default router;