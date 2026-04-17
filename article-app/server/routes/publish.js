const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('./auth');

router.get('/topics', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name FROM topic ORDER BY name'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get topics error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/topics', authenticateToken, async (req, res) => {
  const { name } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ error: 'Topic name is required' });
  }

  try {
    const existing = await pool.query(
      `SELECT id, name FROM topic WHERE LOWER(name) = LOWER($1)`,
      [name.trim()]
    );

    if (existing.rows.length > 0) {
      return res.json(existing.rows[0]);
    }

    const result = await pool.query(
      `INSERT INTO topic (name)
       VALUES ($1)
       RETURNING id, name`,
      [name.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create topic error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { title, topic_id, content } = req.body;

  if (!title || !topic_id) {
    return res.status(400).json({ error: 'Title and topic are required' });
  }

  const words = content?.trim() ? content.trim().split(/\s+/).length : 0;
  const calcReadTime = Math.max(1, Math.round(words / 200));

  try {
    const result = await pool.query(
      `INSERT INTO article (title, topic_id, author_id, read_time_mins, content)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title.trim(), topic_id, req.user.userId, calcReadTime, content || '']
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Publish article error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;