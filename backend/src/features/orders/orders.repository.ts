import pool from '../../config/database';
import { OrderStatus } from '../../common/types';

export async function createOrder(data: {
  consumerId: number;
  storeId: number;
  deliveryAddress: string;
  paymentMethod: string;
  total: number;
  destLng: number;
  destLat: number;
}) {
  const r = await pool.query(
    `INSERT INTO orders (consumer_id, store_id, delivery_address, payment_method, total, status, destination)
     VALUES ($1, $2, $3, $4, $5, $6, ST_SetSRID(ST_MakePoint($7, $8), 4326))
     RETURNING *`,
    [
      data.consumerId, data.storeId, data.deliveryAddress,
      data.paymentMethod, data.total, OrderStatus.CREATED,
      data.destLng, data.destLat,   // PostGIS: (longitud, latitud)
    ]
  );
  return r.rows[0];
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
  const r = await pool.query(
    `SELECT o.*, s.name AS store_name FROM orders o
     JOIN stores s ON o.store_id = s.id
     WHERE o.consumer_id = $1 ORDER BY o.created_at DESC`,
    [consumerId]
  );
  return r.rows;
}

export async function getOrdersByStore(storeId: number) {
  const r = await pool.query(
    `SELECT o.*, u.name AS consumer_name FROM orders o
     JOIN users u ON o.consumer_id = u.id
     WHERE o.store_id = $1 ORDER BY o.created_at DESC`,
    [storeId]
  );
  return r.rows;
}

export async function getAvailableOrders() {
  const r = await pool.query(
    `SELECT o.*, s.name AS store_name, u.name AS consumer_name FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN users u ON o.consumer_id = u.id
     WHERE o.status = $1 ORDER BY o.created_at ASC`,
    [OrderStatus.CREATED]
  );
  return r.rows;
}

export async function getOrdersByDelivery(deliveryUserId: number) {
  const r = await pool.query(
    `SELECT o.*, s.name AS store_name FROM orders o
     JOIN stores s ON o.store_id = s.id
     WHERE o.delivery_user_id = $1 ORDER BY o.created_at DESC`,
    [deliveryUserId]
  );
  return r.rows;
}

export async function getOrderById(orderId: number) {
  const orderR = await pool.query(
    `SELECT
       o.*,
       s.name AS store_name,
       u.name AS consumer_name,
       ST_X(destination::geometry)        AS dest_lng,
       ST_Y(destination::geometry)        AS dest_lat,
       ST_X(delivery_position::geometry)  AS delivery_lng,
       ST_Y(delivery_position::geometry)  AS delivery_lat
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN users u ON o.consumer_id = u.id
     WHERE o.id = $1`,
    [orderId]
  );
  if (!orderR.rows[0]) return null;

  const itemsR = await pool.query(
    `SELECT oi.*, p.name AS product_name FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = $1`,
    [orderId]
  );
  return { ...orderR.rows[0], items: itemsR.rows };
}

export async function updateOrderStatus(orderId: number, status: OrderStatus) {
  const r = await pool.query(
    'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
    [status, orderId]
  );
  return r.rows[0];
}

// Lab 4: acepta la orden y cambia estado a "En entrega"
export async function assignDelivery(orderId: number, deliveryUserId: number) {
  await pool.query(
    `UPDATE orders SET delivery_user_id = $1, status = $2
     WHERE id = $3`,
    [deliveryUserId, OrderStatus.IN_DELIVERY, orderId]
  );
  // Devolver la orden completa con coordenadas
  return getOrderById(orderId);
}

// Lab 4: actualiza la posición del repartidor y verifica si llegó (< 5 metros)
export async function updateDeliveryPosition(
  orderId: number,
  lng: number,
  lat: number
): Promise<{ order: any; arrived: boolean }> {
  // Actualizar posición
  await pool.query(
    `UPDATE orders
     SET delivery_position = ST_SetSRID(ST_MakePoint($1, $2), 4326)
     WHERE id = $3`,
    [lng, lat, orderId]   // PostGIS: (longitud, latitud)
  );

  // Verificar si está a menos de 5 metros del destino
  const check = await pool.query(
    `SELECT
       id,
       ST_DWithin(delivery_position, destination, 5) AS arrived
     FROM orders
     WHERE id = $1`,
    [orderId]
  );

  const arrived = check.rows[0]?.arrived === true;

  // Si llegó, cambiar estado a Entregado automáticamente
  if (arrived) {
    await pool.query(
      `UPDATE orders SET status = $1 WHERE id = $2`,
      [OrderStatus.DELIVERED, orderId]
    );
  }

  const updated = await getOrderById(orderId);
  return { order: updated, arrived };
}