"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.createOrderItems = createOrderItems;
exports.getOrdersByConsumer = getOrdersByConsumer;
exports.getOrdersByStore = getOrdersByStore;
exports.getAvailableOrders = getAvailableOrders;
exports.getOrdersByDelivery = getOrdersByDelivery;
exports.getOrderById = getOrderById;
exports.updateOrderStatus = updateOrderStatus;
exports.assignDelivery = assignDelivery;
const database_1 = __importDefault(require("../../config/database"));
async function createOrder(data) {
    const result = await database_1.default.query(`INSERT INTO orders (consumer_id, store_id, delivery_address, payment_method, total)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`, [data.consumerId, data.storeId, data.deliveryAddress, data.paymentMethod, data.total]);
    return result.rows[0];
}
async function createOrderItems(orderId, items) {
    // Insertamos cada item de la orden
    for (const item of items) {
        await database_1.default.query(`INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5)`, [orderId, item.productId, item.quantity, item.unitPrice, item.subtotal]);
    }
}
async function getOrdersByConsumer(consumerId) {
    const result = await database_1.default.query(`SELECT o.*, s.name AS store_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     WHERE o.consumer_id = $1
     ORDER BY o.created_at DESC`, [consumerId]);
    return result.rows;
}
async function getOrdersByStore(storeId) {
    const result = await database_1.default.query(`SELECT o.*, u.name AS consumer_name
     FROM orders o
     JOIN users u ON o.consumer_id = u.id
     WHERE o.store_id = $1
     ORDER BY o.created_at DESC`, [storeId]);
    return result.rows;
}
// Órdenes disponibles para que el repartidor tome
async function getAvailableOrders() {
    const result = await database_1.default.query(`SELECT o.*, s.name AS store_name, u.name AS consumer_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN users u ON o.consumer_id = u.id
     WHERE o.status = 'ready_for_delivery'
     ORDER BY o.created_at ASC`);
    return result.rows;
}
async function getOrdersByDelivery(deliveryUserId) {
    const result = await database_1.default.query(`SELECT o.*, s.name AS store_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     WHERE o.delivery_user_id = $1
     ORDER BY o.created_at DESC`, [deliveryUserId]);
    return result.rows;
}
async function getOrderById(orderId) {
    const orderResult = await database_1.default.query(`SELECT o.*, s.name AS store_name, u.name AS consumer_name
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN users u ON o.consumer_id = u.id
     WHERE o.id = $1`, [orderId]);
    if (!orderResult.rows[0])
        return null;
    // También traemos los items de la orden
    const itemsResult = await database_1.default.query(`SELECT oi.*, p.name AS product_name
     FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = $1`, [orderId]);
    return { ...orderResult.rows[0], items: itemsResult.rows };
}
async function updateOrderStatus(orderId, status) {
    const result = await database_1.default.query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, orderId]);
    return result.rows[0];
}
async function assignDelivery(orderId, deliveryUserId) {
    const result = await database_1.default.query(`UPDATE orders
     SET delivery_user_id = $1, status = 'taken_by_delivery'
     WHERE id = $2
     RETURNING *`, [deliveryUserId, orderId]);
    return result.rows[0];
}
