// reports.js

const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [reports] = await db.query(`
      SELECT r.*, 
             u.login as reporter_name,
             CASE 
               WHEN r.target_type = 'post' THEN (SELECT title FROM posts WHERE id = r.target_id)
               WHEN r.target_type = 'comment' THEN (SELECT r.target_id)
             END as target_content
      FROM reports r
      LEFT JOIN users u ON r.user_id = u.id
      ORDER BY r.id DESC
    `);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [reports] = await db.query('SELECT * FROM reports WHERE id = ?', [req.params.id]);
    res.json(reports[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { target_type, target_id, reason, status } = req.body;
    const [result] = await db.query(
      'INSERT INTO reports (user_id, target_type, target_id, reason, status) VALUES (?, ?, ?, ?, ?)',
      [1, target_type, target_id, reason, status || 'pending']
    );
    res.json({ success: true, id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { status, reason } = req.body;
    await db.query(
      'UPDATE reports SET status = ?, reason = ? WHERE id = ?',
      [status, reason, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM reports WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
