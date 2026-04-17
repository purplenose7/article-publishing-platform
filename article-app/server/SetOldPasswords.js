const bcrypt = require('bcrypt');
const pool = require('./db');

async function setPasswordsForOldUsers() {
  try {
    const tempPassword = '123456';
    const hash = await bcrypt.hash(tempPassword, 10);

    const usersWithoutPassword = await pool.query(`
      SELECT u.id
      FROM users u
      LEFT JOIN user_passwords p ON p.user_id = u.id
      WHERE p.user_id IS NULL
    `);

    for (const user of usersWithoutPassword.rows) {
      await pool.query(
        `INSERT INTO user_passwords (user_id, password_hash)
         VALUES ($1, $2)`,
        [user.id, hash]
      );
    }

    console.log(`✅ Added passwords for ${usersWithoutPassword.rows.length} old users`);
    process.exit();
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

setPasswordsForOldUsers();