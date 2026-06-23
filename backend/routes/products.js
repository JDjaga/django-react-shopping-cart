import express from 'express';
import pool from '../db.js';
import { getRedisClient } from '../redis.js';

const router = express.Router();

router.get('/categories', async (req, res) => {
  const cacheKey = 'categories';
  const redis = getRedisClient();
  
  try {
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      return res.json(JSON.parse(cachedData));
    }
  } catch (error) {
    // Fall through to DB
  }
  
  const [result] = await pool.query('SELECT * FROM categories ORDER BY name');
  
  try {
    await redis.setEx(cacheKey, 3600, JSON.stringify(result));
  } catch (error) {
    // Ignore cache errors
  }
  
  res.json(result);
});

router.get('/products', async (req, res) => {
  const { search, category, page = 1, limit = 12 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const cacheKey = `products:${search || ''}:${category || ''}:${page}:${limit}`;
  const redis = getRedisClient();

  try {
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      return res.json(JSON.parse(cachedData));
    }
  } catch (error) {
    // Fall through to DB
  }

  let query = `
    SELECT p.*, c.name AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (category) {
    params.push(category);
    query += ` AND c.slug = ?`;
  }
  if (search) {
    params.push(`%${search}%`);
    query += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
  }

  query += ' ORDER BY p.id';

  const allRows = await pool.query(query, params);
  const [rows] = allRows;
  const total = rows.length;
  const products = rows.slice(offset, offset + Number(limit)).map((p) => ({
    ...p,
    price: parseFloat(p.price),
    categoryId: p.category_id,
  }));

  const response = {
    products,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  };

  try {
    await redis.setEx(cacheKey, 300, JSON.stringify(response));
  } catch (error) {
    // Ignore cache errors
  }

  res.json(response);
});

router.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  const cacheKey = `product:${id}`;
  const redis = getRedisClient();

  try {
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      return res.json(JSON.parse(cachedData));
    }
  } catch (error) {
    // Fall through to DB
  }

  const [result] = await pool.query(
    `SELECT p.*, c.name AS category FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = ?`,
    [id]
  );
  if (!result[0]) return res.status(404).json({ error: 'Product not found' });
  const p = result[0];
  const response = { ...p, price: parseFloat(p.price), categoryId: p.category_id };

  try {
    await redis.setEx(cacheKey, 600, JSON.stringify(response));
  } catch (error) {
    // Ignore cache errors
  }

  res.json(response);
});

export default router;
