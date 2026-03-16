"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAuthRoutes = registerAuthRoutes;
const auth_controller_1 = require("./auth.controller");
function registerAuthRoutes(server) {
    server.route({
        method: 'POST',
        path: '/auth/register',
        options: {
            auth: false,
        },
        handler: auth_controller_1.register,
    });
    server.route({
        method: 'POST',
        path: '/auth/login',
        options: {
            auth: false,
        },
        handler: auth_controller_1.login,
    });
}
