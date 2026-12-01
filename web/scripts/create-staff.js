import { pool } from '../server/db.js';
import { hashPassword } from '../server/auth.js';

const staffId = process.env.STAFF_MANV?.trim();
const username = process.env.STAFF_USERNAME?.trim().toLowerCase();
const password = process.env.STAFF_PASSWORD;

if (!staffId || !username || !password) {
  throw new Error('Set STAFF_MANV, STAFF_USERNAME, and STAFF_PASSWORD before creating a staff account.');
}
if (!/^[a-z0-9_.-]{3,40}$/.test(username)) {
  throw new Error('STAFF_USERNAME must contain 3-40 lowercase letters, numbers, dots, underscores, or hyphens.');
}
if (password.length < 6) {
  throw new Error('STAFF_PASSWORD must be at least 6 characters long.');
}

try {
  const staff = await pool.query('SELECT 1 FROM nhanvien WHERE manv = $1', [staffId]);
  if (!staff.rowCount) {
    throw new Error(`No employee with manv ${staffId} exists in the database.`);
  }

  const result = await pool.query(`
    INSERT INTO taikhoan(username, password_hash, role, manv)
    VALUES ($1, $2, 'staff', $3)
    ON CONFLICT (username) DO NOTHING
    RETURNING id
  `, [username, hashPassword(password), staffId]);
  if (!result.rowCount) {
    throw new Error(`Username ${username} is already in use.`);
  }
  console.log(`Created staff account ${username}.`);
} finally {
  await pool.end();
}
