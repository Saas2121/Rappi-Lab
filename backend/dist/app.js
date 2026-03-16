"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createServer = createServer;
const hapi_1 = __importDefault(require("@hapi/hapi"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_1 = require("./features/auth/auth.routes");
const stores_routes_1 = require("./features/stores/stores.routes");
const products_routes_1 = require("./features/products/products.routes");
const orders_routes_1 = require("./features/orders/orders.routes");
dotenv_1.default.config();
async function createServer() {
    const server = hapi_1.default.server({
        port: process.env.PORT || 3000,
        host: '0.0.0.0',
        routes: {
            cors: {
                origin: ['*'], // En producción pon aquí los dominios exactos
            },
        },
    });
    // Registrar todas las rutas de cada feature
    (0, auth_routes_1.registerAuthRoutes)(server);
    (0, stores_routes_1.registerStoresRoutes)(server);
    (0, products_routes_1.registerProductsRoutes)(server);
    (0, orders_routes_1.registerOrdersRoutes)(server);
    // Ruta de health check para saber si el servidor está vivo
    server.route({
        method: 'GET',
        path: '/health',
        options: { auth: false },
        handler: () => ({ status: 'ok', timestamp: new Date().toISOString() }),
    });
    return server;
}
