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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const authRepository = __importStar(require("./auth.repository"));
// El service tiene la lógica de negocio
// No sabe nada de HTTP, solo de reglas del dominio
async function register(data) {
    // Verificar que el email no esté en uso
    const existing = await authRepository.findUserByEmail(data.email);
    if (existing) {
        throw new Error('El email ya está registrado');
    }
    // Validar que si es store, venga el storeName
    if (data.role === 'store' && !data.storeName) {
        throw new Error('Se requiere el nombre de la tienda');
    }
    // Hashear la contraseña (nunca la guardamos en texto plano)
    const hashedPassword = await bcrypt_1.default.hash(data.password, 10);
    // Crear el usuario
    const user = await authRepository.createUser({ ...data, hashedPassword });
    // Si es tienda, crear la tienda asociada
    if (data.role === 'store' && data.storeName) {
        await authRepository.createStore(user.id, data.storeName);
    }
    return user;
}
async function login(data) {
    // Buscar usuario
    const user = await authRepository.findUserByEmail(data.email);
    if (!user) {
        throw new Error('Credenciales inválidas');
    }
    // Verificar contraseña
    const passwordMatch = await bcrypt_1.default.compare(data.password, user.password);
    if (!passwordMatch) {
        throw new Error('Credenciales inválidas');
    }
    // Generar token JWT
    const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
}
