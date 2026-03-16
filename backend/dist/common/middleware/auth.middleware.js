"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.requireRole = requireRole;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Verifica que el token JWT sea válido
// Lo usamos como lifecycle method en las rutas que requieren auth
function authenticate(req, h) {
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
        return h.response({ message: 'Token requerido' }).code(401).takeover();
    }
    const token = authHeader.split(' ')[1];
    try {
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.auth.credentials = { user: payload };
        return h.continue;
    }
    catch {
        return h.response({ message: 'Token inválido o expirado' }).code(401).takeover();
    }
}
// Verifica que el usuario tenga el rol correcto
// Uso: requireRole('consumer') o requireRole('store', 'delivery')
function requireRole(...roles) {
    return (req, h) => {
        const credentials = req.auth.credentials;
        const user = credentials?.user;
        if (!user) {
            return h.response({ message: 'No autenticado' }).code(401).takeover();
        }
        if (!roles.includes(user.role)) {
            return h
                .response({ message: `Acceso denegado. Se requiere rol: ${roles.join(' o ')}` })
                .code(403)
                .takeover();
        }
        return h.continue;
    };
}
