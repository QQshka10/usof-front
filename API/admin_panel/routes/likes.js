// likes.js

const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [likes] = await db.query(`
      SELECT l.*, 
             u.login as author_name,
             CASE 
               WHEN l.post_id IS NOT NULL THEN (SELECT title FROM posts WHERE id = l.post_id)
               WHEN l.comment_id IS NOT NULL THEN (SELECT SUBSTRING(content, 1, 50) FROM comments WHERE id = l.comment_id)
             END as target_content,
             CASE 
               WHEN l.post_id IS NOT NULL THEN 'post'
               WHEN l.comment_id IS NOT NULL THEN 'comment'
             END as target_type
      FROM likes l
      LEFT JOIN users u ON l.author_id = u.id
      ORDER BY l.id DESC
    `);
    res.json(likes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [likes] = await db.query('SELECT * FROM likes WHERE id = ?', [req.params.id]);
    res.json(likes[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { post_id, comment_id, type } = req.body;
    const [result] = await db.query(
      'INSERT INTO likes (author_id, post_id, comment_id, type) VALUES (?, ?, ?, ?)',
      [1, post_id || null, comment_id || null, type]
    );
    res.json({ success: true, id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { type } = req.body;
    await db.query(
      'UPDATE likes SET type = ? WHERE id = ?',
      [type, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM likes WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
