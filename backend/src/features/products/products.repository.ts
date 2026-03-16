import pool from '../../config/database';

export async function getProductsByStore(storeId: number) {
  const result = await pool.query(
    'SELECT * FROM products WHERE store_id = $1 ORDER BY created_at DESC',
    [storeId]
  );
  return result.rows;
}

export async function getProductById(id: number) {
  const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function createProduct(data: {
  storeId: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
}) {
  const result = await pool.query(
    `INSERT INTO products (store_id, name, description, price, image_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.storeId, data.name, data.description || null, data.price, data.imageUrl || null]
  );
  return result.rows[0];
}