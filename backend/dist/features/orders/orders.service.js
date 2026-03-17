"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.getMyOrders = getMyOrders;
exports.getOrdersByStore = getOrdersByStore;
exports.getAvailableOrders = getAvailableOrders;
exports.getMyDeliveries = getMyDeliveries;
exports.getOrderById = getOrderById;
exports.acceptOrder = acceptOrder;
exports.markDelivered = markDelivered;
exports.updateStatus = updateStatus;
exports.declineOrder = declineOrder;
const ordersRepository = __importStar(require("./orders.repository"));
const productsRepository = __importStar(require("../products/products.repository"));
const storesRepository = __importStar(require("../stores/stores.repository"));
async function createOrder(consumerId, data) {
    // Verificar que la tienda existe y está abierta
    const store = await storesRepository.getStoreById(data.storeId);
    if (!store)
        throw new Error('Tienda no encontrada');
    if (!store.is_open)
        throw new Error('La tienda está cerrada');
    // Calcular el total verificando cada producto
    let total = 0;
    const itemsWithPrice = [];
    for (const item of data.items) {
        const product = await productsRepository.getProductById(item.productId);
        if (!product)
            throw new Error(`Producto ${item.productId} no encontrado`);
        if (!product.is_available)
            throw new Error(`El producto "${product.name}" no está disponible`);
        if (product.store_id !== data.storeId)
            throw new Error('El producto no pertenece a esta tienda');
        const subtotal = product.price * item.quantity;
        total += subtotal;
        itemsWithPrice.push({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: product.price,
            subtotal,
        });
    }
    // Crear la orden
    const order = await ordersRepository.createOrder({
        consumerId,
        storeId: data.storeId,
        deliveryAddress: data.deliveryAddress,
        paymentMethod: data.paymentMethod,
        total,
    });
    // Crear los items
    await ordersRepository.createOrderItems(order.id, itemsWithPrice);
    return order;
}
async function getMyOrders(consumerId) {
    return ordersRepository.getOrdersByConsumer(consumerId);
}
async function getOrdersByStore(storeId, userId) {
    // Verificar que la tienda pertenece al usuario
    const store = await storesRepository.getStoreByUserId(userId);
    if (!store || store.id !== storeId) {
        throw new Error('No tienes acceso a esta tienda');
    }
    return ordersRepository.getOrdersByStore(storeId);
}
async function getAvailableOrders() {
    return ordersRepository.getAvailableOrders();
}
async function getMyDeliveries(deliveryUserId) {
    return ordersRepository.getOrdersByDelivery(deliveryUserId);
}
async function getOrderById(orderId) {
    const order = await ordersRepository.getOrderById(orderId);
    if (!order)
        throw new Error('Orden no encontrada');
    return order;
}
async function acceptOrder(orderId, deliveryUserId) {
    const order = await ordersRepository.getOrderById(orderId);
    if (!order)
        throw new Error('Orden no encontrada');
    if (order.status !== 'ready_for_delivery') {
        throw new Error('Esta orden no está disponible para tomar');
    }
    return ordersRepository.assignDelivery(orderId, deliveryUserId);
}
async function markDelivered(orderId, deliveryUserId) {
    const order = await ordersRepository.getOrderById(orderId);
    if (!order)
        throw new Error('Orden no encontrada');
    if (order.delivery_user_id !== deliveryUserId) {
        throw new Error('No puedes marcar como entregada una orden que no es tuya');
    }
    if (order.status !== 'taken_by_delivery') {
        throw new Error('La orden debe estar en camino para marcarla como entregada');
    }
    return ordersRepository.updateOrderStatus(orderId, 'delivered');
}
async function updateStatus(orderId, status) {
    const allowed = ['accepted_by_store', 'ready_for_delivery', 'cancelled'];
    if (!allowed.includes(status)) {
        throw new Error(`Estado no permitido: ${status}`);
    }
    const order = await ordersRepository.getOrderById(orderId);
    if (!order)
        throw new Error('Orden no encontrada');
    return ordersRepository.updateOrderStatus(orderId, status);
}
async function declineOrder(orderId, deliveryUserId) {
    const order = await ordersRepository.getOrderById(orderId);
    if (!order)
        throw new Error('Orden no encontrada');
    if (order.delivery_user_id !== deliveryUserId) {
        throw new Error('No puedes rechazar una orden que no es tuya');
    }
    // Volvemos la orden a "ready_for_delivery" para que otro repartidor la tome
    return ordersRepository.updateOrderStatus(orderId, 'ready_for_delivery');
}
