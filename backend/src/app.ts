import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';

import authRoutes     from './features/auth/auth.routes';
import storesRoutes   from './features/stores/stores.routes';
import productsRoutes from './features/products/products.routes';
import ordersRoutes   from './features/orders/orders.routes';
import { authenticate, requireRole } from './common/middleware/auth.middleware';
import { getOrdersByStore } from './features/orders/orders.controller';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Rutas
app.use('/auth',     authRoutes);
app.use('/stores',   storesRoutes);
app.use('/stores',   productsRoutes);   // GET /stores/:id/products
app.use('/products', productsRoutes);   // POST /products
app.use('/orders',   ordersRoutes);

// GET /stores/:id/orders
app.get('/stores/:id/orders', authenticate, requireRole('store'), getOrdersByStore);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;