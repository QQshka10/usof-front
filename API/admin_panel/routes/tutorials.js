// tutorials.js

const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [tutorials] = await db.query(`SELECT * FROM tutorials ORDER BY id DESC`);
    res.json(tutorials);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [tutorials] = await db.query('SELECT * FROM tutorials WHERE id = ?', [req.params.id]);
    res.json(tutorials[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, url, description } = req.body;
    const [result] = await db.query(
      'INSERT INTO tutorials (title, url, description) VALUES (?, ?, ?)',
      [title, url, description]
    );
    res.json({ success: true, id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, url, description } = req.body;
    await db.query(
      'UPDATE tutorials SET title = ?, url = ?, description = ? WHERE id = ?',
      [title, url, description, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM tutorials WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
