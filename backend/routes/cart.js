import express from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

async function buildCart(userId) {
  const [result] = await pool.query(
    `SELECT ci.product_id, ci.quantity, p.price, p.name AS product_name, p.image_url
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     WHERE ci.user_id = ?`,
    [userId]
  );
  const items = result.map((row) => {
    const price = parseFloat(row.price);
    return {
      productId: row.product_id,
      productName: row.product_name,
      price,
      imageUrl: row.image_url,
      quantity: row.quantity,
      subtotal: price * row.quantity,
    };
  });
  const total = items.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, total, itemCount };
}

router.get('/cart', requireAuth, async (req, res) => {
  res.json(await buildCart(req.userId));
});

router.post('/cart/items', requireAuth, async (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || !quantity || quantity < 1) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const [product] = await pool.query('SELECT id FROM products WHERE id = ?', [productId]);
  if (!product[0]) return res.status(404).json({ error: 'Product not found' });

  const [existing] = await pool.query(
    'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?',
    [req.userId, productId]
  );

  if (existing[0]) {
    await pool.query(
      'UPDATE cart_items SET quantity = ? WHERE id = ?',
      [existing[0].quantity + quantity, existing[0].id]
    );
  } else {
    await pool.query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [req.userId, productId, quantity]
    );
  }

  res.json(await buildCart(req.userId));
});

router.patch('/cart/items/:productId', requireAuth, async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (quantity === 0) {
    await pool.query(
      'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.userId, productId]
    );
  } else {
    await pool.query(
      'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
      [quantity, req.userId, productId]
    );
  }
  res.json(await buildCart(req.userId));
});

router.delete('/cart/items/:productId', requireAuth, async (req, res) => {
  await pool.query(
    'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
    [req.userId, req.params.productId]
  );
  res.json(await buildCart(req.userId));
});

router.delete('/cart', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.userId]);
  res.sendStatus(204);
});

export default router;
