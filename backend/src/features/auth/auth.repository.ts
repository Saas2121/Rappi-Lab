import pool from '../../config/database';
import { RegisterDTO } from './auth.dto';

export async function findUserByEmail(email: string) {
  const result = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0] || null;
}

export async function createUser(data: RegisterDTO & { hashedPassword: string }) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [data.name, data.email, data.hashedPassword, data.role]
  );
  return result.rows[0];
}

export async function createStore(userId: number, storeName: string) {
  const result = await pool.query(
    `INSERT INTO stores (user_id, name)
     VALUES ($1, $2)
     RETURNING *`,
    [userId, storeName]
  );
  return result.rows[0];
}