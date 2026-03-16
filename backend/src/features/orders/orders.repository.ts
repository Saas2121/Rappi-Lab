import pool from '../../config/database';
import { OrderStatus } from '../../common/types';

export async function createOrder(data: {
  consumerId: number;
  storeId: number;
  deliveryAddress: string;
  paymentMethod: string;
  total: number;
}) {
  const result = await pool.query(
    `INSERT INTO orders (consumer_id, store_id, delivery_address, payment_method, total)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.consumerId, data.storeId, data.deliveryAddress, data.paymentMethod, data.total]
  );
  return result.rows[0];
}

export async function createOrderItems(
  orderId: number,
  items: { productId: number; quantity: number; unitPrice: number; subtotal: number }[]
) {
  for (const item of items) {
    await pool.query(
      `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5)`,
      [orderId, item.productId, item.quantity, item.unitPrice, item.subtotal]
    );
  }
}

export async function getOrdersByConsumer(consumerId: number) {
  const result = await pool.query(
    `SELECT o.*, s.name AS store_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     WHERE o.consumer_id = $1
     ORDER BY o.created_at DESC`,
    [consumerId]
  );
  return result.rows;
}

export async function getOrdersByStore(storeId: number) {
  const result = await pool.query(
    `SELECT o.*, u.name AS consumer_name
     FROM orders o
     JOIN users u ON o.consumer_id = u.id
     WHERE o.store_id = $1
     ORDER BY o.created_at DESC`,
    [storeId]
  );
  return result.rows;
}

export async function getAvailableOrders() {
  const result = await pool.query(
    `SELECT o.*, s.name AS store_name, u.name AS consumer_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN users u ON o.consumer_id = u.id
     WHERE o.status = 'ready_for_delivery'
     ORDER BY o.created_at ASC`
  );
  return result.rows;
}

export async function getOrdersByDelivery(deliveryUserId: number) {
  const result = await pool.query(
    `SELECT o.*, s.name AS store_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     WHERE o.delivery_user_id = $1
     ORDER BY o.created_at DESC`,
    [deliveryUserId]
  );
  return result.rows;
}

export async function getOrderById(orderId: number) {
  const orderResult = await pool.query(
    `SELECT o.*, s.name AS store_name, u.name AS consumer_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN users u ON o.consumer_id = u.id
     WHERE o.id = $1`,
    [orderId]
  );

  if (!orderResult.rows[0]) return null;

  const itemsResult = await pool.query(
    `SELECT oi.*, p.name AS product_name
     FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = $1`,
    [orderId]
  );

  return { ...orderResult.rows[0], items: itemsResult.rows };
}

export async function updateOrderStatus(orderId: number, status: OrderStatus) {
  const result = await pool.query(
    'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
    [status, orderId]
  );
  return result.rows[0];
}

export async function assignDelivery(orderId: number, deliveryUserId: number) {
  const result = await pool.query(
    `UPDATE orders
     SET delivery_user_id = $1, status = 'taken_by_delivery'
     WHERE id = $2
     RETURNING *`,
    [deliveryUserId, orderId]
  );
  return result.rows[0];
}