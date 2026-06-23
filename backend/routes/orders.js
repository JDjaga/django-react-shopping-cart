import express from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { sendOrderConfirmation } from '../emailService.js';

const router = express.Router();

async function getOrderWithItems(orderId) {
  const [orderResult] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
  const order = orderResult[0];
  if (!order) return null;

  const [itemsResult] = await pool.query(
    'SELECT * FROM order_items WHERE order_id = ?',
    [orderId]
  );

  return {
    id: order.id,
    userId: order.user_id,
    status: order.status,
    total: parseFloat(order.total),
    shippingAddress: order.shipping_address,
    createdAt: order.created_at,
    items: itemsResult.map((item) => ({
      productId: item.product_id,
      productName: item.product_name,
      price: parseFloat(item.price),
      quantity: item.quantity,
      subtotal: parseFloat(item.price) * item.quantity,
    })),
  };
}

router.get('/orders', requireAuth, async (req, res) => {
  const [result] = await pool.query(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
    [req.userId]
  );
  const orders = await Promise.all(result.map((o) => getOrderWithItems(o.id)));
  res.json(orders);
});

router.post('/orders', requireAuth, async (req, res) => {
  const { shippingAddress } = req.body;
  if (!shippingAddress || shippingAddress.length < 5) {
    return res.status(400).json({ error: 'Valid shipping address is required' });
  }

  const [cartResult] = await pool.query(
    `SELECT ci.product_id, ci.quantity, p.price, p.name AS product_name
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     WHERE ci.user_id = ?`,
    [req.userId]
  );

  if (cartResult.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const total = cartResult.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  );

  const [orderResult] = await pool.query(
    'INSERT INTO orders (user_id, status, total, shipping_address) VALUES (?, ?, ?, ?)',
    [req.userId, 'confirmed', total, shippingAddress]
  );
  const order = { id: orderResult.insertId, userId: req.userId, status: 'confirmed', total, shippingAddress, createdAt: new Date() };

  for (const item of cartResult) {
    await pool.query(
      'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?)',
      [order.id, item.product_id, item.product_name, item.price, item.quantity]
    );
  }

  await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.userId]);

  // Get user email for order confirmation email
  const [userResult] = await pool.query('SELECT email FROM users WHERE id = ?', [req.userId]);
  const userEmail = userResult[0]?.email;

  // Send order confirmation email
  if (userEmail) {
    try {
      const items = cartResult.map(item => ({
        productName: item.product_name,
        price: parseFloat(item.price),
        quantity: item.quantity
      }));
      await sendOrderConfirmation(userEmail, order.id, items, total);
    } catch (emailError) {
      console.log('Failed to send order confirmation email:', emailError);
    }
  }

  res.status(201).json(await getOrderWithItems(order.id));
});

router.get('/orders/:id', requireAuth, async (req, res) => {
  const order = await getOrderWithItems(req.params.id);
  if (!order || order.userId !== req.userId) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

export default router;
