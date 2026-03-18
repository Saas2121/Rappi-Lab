import pool from '../../config/database';

export async function getAllStores() {
  const r = await pool.query('SELECT id, name, is_open, created_at FROM stores ORDER BY created_at DESC');
  return r.rows;
}

export async function getStoreById(id: number) {
  const r = await pool.query(
    'SELECT s.*, u.name AS owner_name FROM stores s JOIN users u ON s.user_id = u.id WHERE s.id = $1',
    [id]
  );
  return r.rows[0] || null;
}

export async function getStoreByUserId(userId: number) {
  const r = await pool.query('SELECT * FROM stores WHERE user_id = $1', [userId]);
  return r.rows[0] || null;
}

export async function updateStoreStatus(storeId: number, isOpen: boolean) {
  const r = await pool.query(
    'UPDATE stores SET is_open = $1 WHERE id = $2 RETURNING *',
    [isOpen, storeId]
  );
  return r.rows[0];
}