const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('./auth');

// Get comments for article
router.get('/:articleId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id,
              c.body AS content,
              c.posted_on AS commented_on,
              c.parent_comment_id,
              u.username,
              u.id AS user_id
       FROM comment c
       JOIN users u ON u.id = c.user_id
       WHERE c.article_id = $1
       ORDER BY c.posted_on ASC, c.id ASC`,
      [req.params.articleId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get comments error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Post a comment
router.post('/:articleId', authenticateToken, async (req, res) => {
  const { content, parent_comment_id } = req.body;

  if (!content?.trim()) {
    return res.status(400).json({ error: 'Comment cannot be empty' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO comment (body, user_id, article_id, parent_comment_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id,
                 body AS content,
                 posted_on AS commented_on,
                 parent_comment_id,
                 user_id`,
      [content.trim(), req.user.userId, req.params.articleId, parent_comment_id || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Post comment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;