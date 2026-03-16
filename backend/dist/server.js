"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
async function start() {
    try {
        const server = await (0, app_1.createServer)();
        await server.start();
        console.log(`\n🚀 Servidor corriendo en: ${server.info.uri}`);
        console.log(`   Health check: ${server.info.uri}/health\n`);
    }
    catch (err) {
        console.error('Error al iniciar el servidor:', err);
        process.exit(1);
    }
}
start();
