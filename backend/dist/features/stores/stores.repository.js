"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllStores = getAllStores;
exports.getStoreById = getStoreById;
exports.getStoreByUserId = getStoreByUserId;
exports.updateStoreStatus = updateStoreStatus;
const database_1 = __importDefault(require("../../config/database"));
async function getAllStores() {
    const result = await database_1.default.query('SELECT id, name, is_open, created_at FROM stores ORDER BY created_at DESC');
    return result.rows;
}
async function getStoreById(id) {
    const result = await database_1.default.query('SELECT s.*, u.name AS owner_name FROM stores s JOIN users u ON s.user_id = u.id WHERE s.id = $1', [id]);
    return result.rows[0] || null;
}
async function getStoreByUserId(userId) {
    const result = await database_1.default.query('SELECT * FROM stores WHERE user_id = $1', [userId]);
    return result.rows[0] || null;
}
async function updateStoreStatus(storeId, isOpen) {
    const result = await database_1.default.query('UPDATE stores SET is_open = $1 WHERE id = $2 RETURNING *', [isOpen, storeId]);
    return result.rows[0];
}
