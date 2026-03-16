"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerOrdersRoutes = registerOrdersRoutes;
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const orders_controller_1 = require("./orders.controller");
function registerOrdersRoutes(server) {
    server.route([
        // Consumer crea una orden
        {
            method: 'POST',
            path: '/orders',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('consumer') }],
            },
            handler: orders_controller_1.createOrderHandler,
        },
        // Consumer ve sus órdenes
        {
            method: 'GET',
            path: '/orders/my',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('consumer') }],
            },
            handler: orders_controller_1.getMyOrdersHandler,
        },
        // Delivery ve órdenes disponibles
        {
            method: 'GET',
            path: '/orders/available',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('delivery') }],
            },
            handler: orders_controller_1.getAvailableOrdersHandler,
        },
        // Delivery ve sus órdenes aceptadas
        {
            method: 'GET',
            path: '/orders/my-deliveries',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('delivery') }],
            },
            handler: orders_controller_1.getMyDeliveriesHandler,
        },
        // Detalle de una orden (cualquier usuario autenticado)
        {
            method: 'GET',
            path: '/orders/{id}',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }],
            },
            handler: orders_controller_1.getOrderByIdHandler,
        },
        // Delivery acepta una orden
        {
            method: 'PATCH',
            path: '/orders/{id}/accept',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('delivery') }],
            },
            handler: orders_controller_1.acceptOrderHandler,
        },
        // Store cambia el estado de una orden
        {
            method: 'PATCH',
            path: '/orders/{id}/status',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('store') }],
            },
            handler: orders_controller_1.updateOrderStatusHandler,
        },
        // Delivery rechaza una orden
        {
            method: 'PATCH',
            path: '/orders/{id}/decline',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('delivery') }],
            },
            handler: orders_controller_1.declineOrderHandler,
        },
    ]);
}
