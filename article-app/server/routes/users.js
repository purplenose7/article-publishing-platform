const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('./auth');

// Recommended authors
router.get('/recommended/:userId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.bio,
              get_follower_count(u.id) AS followers
       FROM users u
       WHERE u.id != $1
         AND u.id NOT IN (
           SELECT following_id FROM follows WHERE follower_id = $1
         )
       ORDER BY get_follower_count(u.id) DESC, u.joined_on DESC
       LIMIT 5`,
      [req.params.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Recommended users error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Followers of a user
router.get('/:id/followers', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.bio
       FROM follows f
       JOIN users u ON u.id = f.follower_id
       WHERE f.following_id = $1
       ORDER BY u.username ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Followers error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// People a user follows
router.get('/:id/following', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.bio
       FROM follows f
       JOIN users u ON u.id = f.following_id
       WHERE f.follower_id = $1
       ORDER BY u.username ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Following error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Preferences
router.get('/:id/preferences', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM preferences WHERE user_id = $1`,
      [req.params.id]
    );
    res.json(result.rows[0] || {});
  } catch (err) {
    console.error('Preferences error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get profile
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await pool.query(
      `SELECT id, username, email, bio, joined_on, is_member
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const articles = await pool.query(
      `SELECT a.id, a.title, a.published_date, a.read_time_mins, t.name AS topic
       FROM article a
       JOIN topic t ON t.id = a.topic_id
       WHERE a.author_id = $1
       ORDER BY a.published_date DESC`,
      [id]
    );

    const followerCount = await pool.query(
      `SELECT COUNT(*)::int AS count FROM follows WHERE following_id = $1`,
      [id]
    );

    const followingCount = await pool.query(
      `SELECT COUNT(*)::int AS count FROM follows WHERE follower_id = $1`,
      [id]
    );

    const isFollowing = await pool.query(
      `SELECT 1
       FROM follows
       WHERE follower_id = $1 AND following_id = $2`,
      [req.user.userId, id]
    );

    res.json({
      user: user.rows[0],
      articles: articles.rows,
      followerCount: followerCount.rows[0].count,
      followingCount: followingCount.rows[0].count,
      isFollowing: isFollowing.rows.length > 0
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle follow
router.post('/:id/follow', authenticateToken, async (req, res) => {
  try {
    await pool.query('CALL toggle_follow($1, $2)', [
      req.user.userId,
      req.params.id
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error('Follow toggle error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update profile + preferences
router.put('/:id', authenticateToken, async (req, res) => {
  const { bio, send_email_notifications } = req.body;

  try {
    await pool.query(
      `UPDATE users SET bio = $1 WHERE id = $2`,
      [bio, req.params.id]
    );

    await pool.query(
      `UPDATE preferences
       SET send_email_notifications = $1
       WHERE user_id = $2`,
      [send_email_notifications, req.params.id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;