const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('./auth');

// Trending feed
router.get('/trending', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.title, a.published_date, a.read_time_mins,
             u.username, u.id as author_id, t.name as topic,
             COUNT(CASE WHEN i.is_liked THEN 1 END) as likes,
             COUNT(CASE WHEN i.is_bookmarked THEN 1 END) as bookmarks
      FROM article a
      JOIN users u ON u.id = a.author_id
      JOIN topic t ON t.id = a.topic_id
      LEFT JOIN user_article_interactions i ON i.article_id = a.id
      GROUP BY a.id, u.username, u.id, t.name
      ORDER BY (COUNT(CASE WHEN i.is_liked THEN 1 END) + COUNT(CASE WHEN i.is_bookmarked THEN 1 END)) DESC
      LIMIT 20
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Personalised feed
router.get('/feed/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(`
      SELECT a.id, a.title, a.published_date, a.read_time_mins,
             u.username, u.id as author_id, t.name as topic
      FROM article a
      JOIN users u ON u.id = a.author_id
      JOIN topic t ON t.id = a.topic_id
      WHERE a.author_id IN (
        SELECT following_id FROM follows WHERE follower_id = $1
      )
      AND a.id NOT IN (
        SELECT article_id FROM user_article_interactions
        WHERE user_id = $1 AND is_read = TRUE
      )
      ORDER BY a.published_date DESC
      LIMIT 20
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Search articles
router.get('/search', authenticateToken, async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  try {
    const result = await pool.query(`
      SELECT a.id, a.title, a.published_date, a.read_time_mins,
             u.username, u.id as author_id, t.name as topic
      FROM article a
      JOIN users u ON u.id = a.author_id
      JOIN topic t ON t.id = a.topic_id
      WHERE LOWER(a.title) LIKE LOWER($1)
         OR LOWER(u.username) LIKE LOWER($1)
         OR LOWER(t.name) LIKE LOWER($1)
      ORDER BY a.published_date DESC
      LIMIT 20
    `, [`%${q}%`]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reading list (bookmarked articles)
router.get('/bookmarks/:userId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.title, a.published_date, a.read_time_mins,
              u.username, u.id as author_id, t.name as topic
       FROM article a
       JOIN users u ON u.id = a.author_id
       JOIN topic t ON t.id = a.topic_id
       JOIN user_article_interactions i ON i.article_id = a.id
       WHERE i.user_id = $1 AND i.is_bookmarked = TRUE
       ORDER BY a.published_date DESC`,
      [req.params.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
// Reading history / recent activity
router.get('/history/:userId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.title, a.published_date, a.read_time_mins,
              a.content,
              u.username, u.id as author_id,
              t.name as topic,
              i.read_on,
              i.is_liked,
              i.is_bookmarked
       FROM user_article_interactions i
       JOIN article a ON a.id = i.article_id
       JOIN users u ON u.id = a.author_id
       JOIN topic t ON t.id = a.topic_id
       WHERE i.user_id = $1
         AND i.is_read = TRUE
       ORDER BY i.read_on DESC, a.id DESC
       LIMIT 50`,
      [req.params.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
// Get single article
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT a.id, a.title, a.published_date, a.read_time_mins, a.content,
              u.username, u.id as author_id, t.name as topic,
              i.is_liked, i.is_bookmarked
       FROM article a
       JOIN users u ON u.id = a.author_id
       JOIN topic t ON t.id = a.topic_id
       LEFT JOIN user_article_interactions i
         ON i.article_id = a.id AND i.user_id = $2
       WHERE a.id = $1`,
      [id, req.user.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Article not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark article as read
router.post('/:id/read', authenticateToken, async (req, res) => {
  try {
    await pool.query('CALL mark_article_read($1, $2)', [req.user.userId, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Like / bookmark toggle
router.post('/:id/interact', authenticateToken, async (req, res) => {
  const { type } = req.body;
  const field = type === 'like' ? 'is_liked' : 'is_bookmarked';
  try {
    await pool.query(
      `INSERT INTO user_article_interactions (user_id, article_id, ${field})
       VALUES ($1, $2, TRUE)
       ON CONFLICT (user_id, article_id)
       DO UPDATE SET ${field} = NOT user_article_interactions.${field}`,
      [req.user.userId, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;