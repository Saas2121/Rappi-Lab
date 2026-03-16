"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStoresRoutes = registerStoresRoutes;
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const stores_controller_1 = require("./stores.controller");
const orders_controller_1 = require("../orders/orders.controller");
function registerStoresRoutes(server) {
    server.route([
        // Cualquier usuario autenticado puede ver tiendas
        {
            method: 'GET',
            path: '/stores',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }],
            },
            handler: stores_controller_1.getAllStoresHandler,
        },
        {
            method: 'GET',
            path: '/stores/{id}',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }],
            },
            handler: stores_controller_1.getStoreByIdHandler,
        },
        // Solo el dueño de la tienda puede ver su tienda y sus órdenes
        {
            method: 'GET',
            path: '/stores/my',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('store') }],
            },
            handler: stores_controller_1.getMyStoreHandler,
        },
        {
            method: 'PATCH',
            path: '/stores/{id}/status',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('store') }],
            },
            handler: stores_controller_1.toggleStoreStatusHandler,
        },
        {
            method: 'GET',
            path: '/stores/{id}/orders',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('store') }],
            },
            handler: orders_controller_1.getOrdersByStoreHandler,
        },
    ]);
}
