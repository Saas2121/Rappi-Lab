"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findUserByEmail = findUserByEmail;
exports.createUser = createUser;
exports.createStore = createStore;
const database_1 = __importDefault(require("../../config/database"));
// El repository es el único que habla con la base de datos
async function findUserByEmail(email) {
    const result = await database_1.default.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
}
async function createUser(data) {
    const result = await database_1.default.query(`INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`, [data.name, data.email, data.hashedPassword, data.role]);
    return result.rows[0];
}
async function createStore(userId, storeName) {
    const result = await database_1.default.query(`INSERT INTO stores (user_id, name)
     VALUES ($1, $2)
     RETURNING *`, [userId, storeName]);
    return result.rows[0];
}
