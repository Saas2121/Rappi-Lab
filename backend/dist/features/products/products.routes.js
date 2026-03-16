"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerProductsRoutes = registerProductsRoutes;
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const products_controller_1 = require("./products.controller");
function registerProductsRoutes(server) {
    server.route([
        // Cualquier usuario autenticado puede ver productos de una tienda
        {
            method: 'GET',
            path: '/stores/{id}/products',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }],
            },
            handler: products_controller_1.getProductsByStoreHandler,
        },
        // Solo el dueño de tienda puede crear productos
        {
            method: 'POST',
            path: '/products',
            options: {
                pre: [{ method: auth_middleware_1.authenticate }, { method: (0, auth_middleware_1.requireRole)('store') }],
            },
            handler: products_controller_1.createProductHandler,
        },
    ]);
}
