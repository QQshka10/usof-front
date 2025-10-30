// comments.js

const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [comments] = await db.query(`
      SELECT c.*, u.login as author_name, p.title as post_title
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN posts p ON c.post_id = p.id
      ORDER BY c.id DESC
    `);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [comments] = await db.query('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    res.json(comments[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { post_id, content, status } = req.body;
    const [result] = await db.query(
      'INSERT INTO comments (post_id, author_id, content, status) VALUES (?, ?, ?, ?)',
      [post_id, 1, content, status || 'active']
    );
    res.json({ success: true, id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { content, status } = req.body;
    await db.query(
      'UPDATE comments SET content = ?, status = ? WHERE id = ?',
      [content, status, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
