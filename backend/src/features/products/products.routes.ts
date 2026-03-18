import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth.middleware';
import * as productsController from './products.controller';

const router = Router();

// POST /products
router.post('/', authenticate, requireRole('store'), productsController.createProduct);

// GET /stores/:id/products — montado desde app.ts en /stores
router.get('/:id/products', authenticate, productsController.getProductsByStore);

export default router;