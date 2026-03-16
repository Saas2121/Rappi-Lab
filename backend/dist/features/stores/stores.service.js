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
exports.getAllStores = getAllStores;
exports.getStoreById = getStoreById;
exports.getMyStore = getMyStore;
exports.toggleStoreStatus = toggleStoreStatus;
const storesRepository = __importStar(require("./stores.repository"));
async function getAllStores() {
    return storesRepository.getAllStores();
}
async function getStoreById(id) {
    const store = await storesRepository.getStoreById(id);
    if (!store)
        throw new Error('Tienda no encontrada');
    return store;
}
async function getMyStore(userId) {
    const store = await storesRepository.getStoreByUserId(userId);
    if (!store)
        throw new Error('No tienes tienda asociada');
    return store;
}
async function toggleStoreStatus(storeId, userId, isOpen) {
    // Verificar que la tienda pertenece al usuario
    const store = await storesRepository.getStoreByUserId(userId);
    if (!store || store.id !== storeId) {
        throw new Error('No tienes permiso para modificar esta tienda');
    }
    return storesRepository.updateStoreStatus(storeId, isOpen);
}
