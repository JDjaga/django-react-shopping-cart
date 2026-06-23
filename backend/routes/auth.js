import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { requireAuth, generateToken } from '../middleware/auth.js';
import { sendWelcomeEmail } from '../emailService.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
    [email, passwordHash, name]
  );
  const user = { id: result.insertId, email, name, createdAt: new Date() };
  const token = generateToken(user.id);

  // Send welcome email
  try {
    await sendWelcomeEmail(email, name);
  } catch (emailError) {
    console.log('Failed to send welcome email:', emailError);
  }

  res.status(201).json({
    token,
    user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt, profilePic: null },
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const [result] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = result[0];
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = generateToken(user.id);
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, createdAt: user.created_at },
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const [result] = await pool.query(
    'SELECT id, email, name, created_at, profile_pic FROM users WHERE id = ?',
    [req.userId]
  );
  const user = result[0];
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, email: user.email, name: user.name, createdAt: user.created_at, profilePic: user.profile_pic });
});

router.patch('/me', requireAuth, async (req, res) => {
  const { name, profilePic } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  await pool.query(
    'UPDATE users SET name = ?, profile_pic = ? WHERE id = ?',
    [name, profilePic || null, req.userId]
  );
  const [result] = await pool.query(
    'SELECT id, email, name, created_at, profile_pic FROM users WHERE id = ?',
    [req.userId]
  );
  const user = result[0];
  res.json({ id: user.id, email: user.email, name: user.name, createdAt: user.created_at, profilePic: user.profile_pic });
});

router.delete('/me', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = ?)', [req.userId]);
  await pool.query('DELETE FROM orders WHERE user_id = ?', [req.userId]);
  await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.userId]);
  await pool.query('DELETE FROM users WHERE id = ?', [req.userId]);
  res.sendStatus(204);
});

export default router;
