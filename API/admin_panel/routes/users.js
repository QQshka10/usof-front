// users.js

const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT id, login, full_name, email, role, rating, email_confirmed, created_at 
      FROM users 
      ORDER BY id DESC
    `);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [users] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    res.json(users[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { login, password, full_name, email, role } = req.body;
    const [result] = await db.query(
      'INSERT INTO users (login, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)',
      [login, password, full_name, email, role || 'user']
    );
    res.json({ success: true, id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { login, full_name, email, role, rating, email_confirmed } = req.body;
    await db.query(
      'UPDATE users SET login = ?, full_name = ?, email = ?, role = ?, rating = ?, email_confirmed = ? WHERE id = ?',
      [login, full_name, email, role, rating, email_confirmed, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
