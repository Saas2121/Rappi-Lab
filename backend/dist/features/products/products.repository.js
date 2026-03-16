"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProductsByStore = getProductsByStore;
exports.getProductById = getProductById;
exports.createProduct = createProduct;
const database_1 = __importDefault(require("../../config/database"));
async function getProductsByStore(storeId) {
    const result = await database_1.default.query('SELECT * FROM products WHERE store_id = $1 ORDER BY created_at DESC', [storeId]);
    return result.rows;
}
async function getProductById(id) {
    const result = await database_1.default.query('SELECT * FROM products WHERE id = $1', [id]);
    return result.rows[0] || null;
}
async function createProduct(data) {
    const result = await database_1.default.query(`INSERT INTO products (store_id, name, description, price, image_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`, [data.storeId, data.name, data.description || null, data.price, data.imageUrl || null]);
    return result.rows[0];
}
