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
exports.getAllStoresHandler = getAllStoresHandler;
exports.getStoreByIdHandler = getStoreByIdHandler;
exports.getMyStoreHandler = getMyStoreHandler;
exports.toggleStoreStatusHandler = toggleStoreStatusHandler;
const storesService = __importStar(require("./stores.service"));
async function getAllStoresHandler(req, h) {
    try {
        const stores = await storesService.getAllStores();
        return h.response(stores).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(500);
    }
}
async function getStoreByIdHandler(req, h) {
    try {
        const id = parseInt(req.params.id);
        const store = await storesService.getStoreById(id);
        return h.response(store).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(404);
    }
}
async function getMyStoreHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const store = await storesService.getMyStore(user.userId);
        return h.response(store).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(404);
    }
}
async function toggleStoreStatusHandler(req, h) {
    try {
        const user = req.auth.credentials.user;
        const storeId = parseInt(req.params.id);
        const { isOpen } = req.payload;
        const store = await storesService.toggleStoreStatus(storeId, user.userId, isOpen);
        return h.response(store).code(200);
    }
    catch (err) {
        return h.response({ message: err.message }).code(400);
    }
}
