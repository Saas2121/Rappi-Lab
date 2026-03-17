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
exports.createOrderHandler = createOrderHandler;
exports.getMyOrdersHandler = getMyOrdersHandler;
exports.getOrdersByStoreHandler = getOrdersByStoreHandler;
exports.getAvailableOrdersHandler = getAvailableOrdersHandler;
exports.getMyDeliveriesHandler = getMyDeliveriesHandler;
exports.getOrderByIdHandler = getOrderByIdHandler;
exports.acceptOrderHandler = acceptOrderHandler;
exports.updateOrderStatusHandler = updateOrderStatusHandler;
exports.markDeliveredHandler = markDeliveredHandler;
exports.declineOrderHandler = declineOrderHandler;
const ordersService = __importStar(require("./orders.service"));
async function createOrderHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const order = await ordersService.createOrder(user.userId, req.payload);
        return h.response(order).code(201);
    }
    catch (err) {
        return h.response({ message: err.message }).code(400);
    }
}
async function getMyOrdersHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const orders = await ordersService.getMyOrders(user.userId);
        return h.response(orders).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(500);
    }
}
async function getOrdersByStoreHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const storeId = parseInt(req.params.id);
        const orders = await ordersService.getOrdersByStore(storeId, user.userId);
        return h.response(orders).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(403);
    }
}
async function getAvailableOrdersHandler(req, h) {
    try {
        const orders = await ordersService.getAvailableOrders();
        return h.response(orders).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(500);
    }
}
async function getMyDeliveriesHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const orders = await ordersService.getMyDeliveries(user.userId);
        return h.response(orders).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(500);
    }
}
async function getOrderByIdHandler(req, h) {
    try {
        const orderId = parseInt(req.params.id);
        const order = await ordersService.getOrderById(orderId);
        return h.response(order).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(404);
    }
}
async function acceptOrderHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const orderId = parseInt(req.params.id);
        const order = await ordersService.acceptOrder(orderId, user.userId);
        return h.response(order).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(400);
    }
}
// Store actualiza el estado de una orden (accepted_by_store, ready_for_delivery)
async function updateOrderStatusHandler(req, h) {
    try {
        const orderId = parseInt(req.params.id);
        const { status } = req.payload;
        const order = await ordersService.updateStatus(orderId, status);
        return h.response(order).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(400);
    }
}
async function markDeliveredHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const orderId = parseInt(req.params.id);
        const order = await ordersService.markDelivered(orderId, user.userId);
        return h.response(order).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(400);
    }
}
async function declineOrderHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const orderId = parseInt(req.params.id);
        const order = await ordersService.declineOrder(orderId, user.userId);
        return h.response(order).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(400);
    }
}
