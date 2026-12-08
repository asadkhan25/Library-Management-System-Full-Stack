// database.js - PostgreSQL database setup
import pkg from 'pg';
const { Pool } = pkg;
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL;

const hasDbConfig = Boolean(
  connectionString ||
  process.env.DB_HOST ||
  (!process.env.VERCEL && process.env.DB_PASSWORD)
);

// Create PostgreSQL connection pool only when configuration is present
const pool = hasDbConfig
  ? new Pool(
      connectionString
        ? {
            connectionString,
            ssl: { rejectUnauthorized: false }
          }
        : {
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 5432,
            database: process.env.DB_NAME || 'lms',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD
          }
    )
  : null;

if (pool) {
  pool.on('error', (err) => {
    console.error('❌ PostgreSQL connection error:', err);
  });
}

export const isDatabaseConfigured = () => Boolean(pool);

// Create admins table
const createAdminsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  try {
    await pool.query(query);
  } catch (error) {
    console.error('❌ Error creating admins table:', error);
  }
};

// Create tokens table
const createTokensTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS tokens (
      id SERIAL PRIMARY KEY,
      admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expires_at TIMESTAMP NOT NULL
    )
  `;

  try {
    await pool.query(query);
  } catch (error) {
    console.error('❌ Error creating tokens table:', error);
  }
};

// Create password reset tokens table
const createPasswordResetTokensTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id SERIAL PRIMARY KEY,
      admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expires_at TIMESTAMP NOT NULL,
      used BOOLEAN DEFAULT FALSE
    )
  `;

  try {
    await pool.query(query);
  } catch (error) {
    console.error('❌ Error creating password reset tokens table:', error);
  }
};

// Initialize with default admin accounts if table is empty
const initializeAdmins = async () => {
  try {
    const result = await pool.query('SELECT COUNT(*) as count FROM admins');
    const count = parseInt(result.rows[0].count);

    if (count === 0) {
      const hashedPassword = await bcrypt.hash('admin', 10);

      await pool.query(
        'INSERT INTO admins (email, password) VALUES ($1, $2)',
        ['admin1@lms.com', hashedPassword]
      );
      await pool.query(
        'INSERT INTO admins (email, password) VALUES ($1, $2)',
        ['admin2@lms.com', hashedPassword]
      );
    }
  } catch (error) {
    console.error('❌ Error initializing admins:', error);
  }
};

let initPromise = null;
const ensureDbReady = async () => {
  if (!pool) return false;
  if (!initPromise) {
    initPromise = (async () => {
      await createAdminsTable();
      await createTokensTable();
      await createPasswordResetTokensTable();
      await initializeAdmins();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return true;
};

// Export pool for queries
export default pool;

// Helper function to get admin by email
export const getAdminByEmail = async (email) => {
  if (!(await ensureDbReady())) return null;
  try {
    const result = await pool.query(
      'SELECT * FROM admins WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting admin:', error);
    return null;
  }
};

// Helper function to get all admins
export const getAllAdmins = async () => {
  if (!(await ensureDbReady())) return [];
  try {
    const result = await pool.query(
      'SELECT id, email, created_at FROM admins'
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting admins:', error);
    return [];
  }
};

// Helper function to create admin
export const createAdmin = async (email, password) => {
  if (!(await ensureDbReady())) return null;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO admins (email, password) VALUES ($1, $2) RETURNING id, email, created_at',
      [email, hashedPassword]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating admin:', error);
    return null;
  }
};

// ========== TOKEN MANAGEMENT FUNCTIONS ==========

// Save token to database
export const saveToken = async (adminId, token, expiresAt) => {
  if (!(await ensureDbReady())) return false;
  try {
    await pool.query(
      'INSERT INTO tokens (admin_id, token, expires_at) VALUES ($1, $2, $3)',
      [adminId, token, expiresAt]
    );
    return true;
  } catch (error) {
    console.error('Error saving token:', error);
    return false;
  }
};

// Delete token from database (logout)
export const deleteToken = async (token) => {
  if (!(await ensureDbReady())) return false;
  try {
    const result = await pool.query(
      'DELETE FROM tokens WHERE token = $1',
      [token]
    );
    return result.rowCount > 0;
  } catch (error) {
    console.error('Error deleting token:', error);
    return false;
  }
};

// Validate token exists in database and is not expired
export const validateToken = async (token) => {
  if (!(await ensureDbReady())) return null;
  try {
    const result = await pool.query(
      'SELECT * FROM tokens WHERE token = $1 AND expires_at > NOW()',
      [token]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error validating token:', error);
    return null;
  }
};

// Cleanup expired tokens
export const cleanupExpiredTokens = async () => {
  if (!(await ensureDbReady())) return 0;
  try {
    const result = await pool.query(
      'DELETE FROM tokens WHERE expires_at <= NOW()'
    );
    return result.rowCount;
  } catch (error) {
    console.error('Error cleaning up expired tokens:', error);
    return 0;
  }
};

// Get all tokens with admin details
export const getAllTokens = async () => {
  if (!(await ensureDbReady())) return [];
  try {
    const result = await pool.query(`
      SELECT 
        t.id,
        t.admin_id,
        a.email as admin_email,
        t.token,
        t.created_at,
        t.expires_at,
        CASE 
          WHEN t.expires_at > NOW() THEN 'Active'
          ELSE 'Expired'
        END as status
      FROM tokens t
      JOIN admins a ON t.admin_id = a.id
      ORDER BY t.created_at DESC
    `);
    return result.rows;
  } catch (error) {
    console.error('Error getting tokens:', error);
    return [];
  }
};

// ========== PASSWORD RESET TOKEN MANAGEMENT ==========

// Save password reset token
export const savePasswordResetToken = async (adminId, token, expiresAt) => {
  if (!(await ensureDbReady())) return false;
  try {
    await pool.query(
      'INSERT INTO password_reset_tokens (admin_id, token, expires_at) VALUES ($1, $2, $3)',
      [adminId, token, expiresAt]
    );
    return true;
  } catch (error) {
    console.error('Error saving password reset token:', error);
    return false;
  }
};

// Validate password reset token (check if exists, not expired, and not used)
export const validatePasswordResetToken = async (token) => {
  if (!(await ensureDbReady())) return null;
  try {
    const result = await pool.query(
      'SELECT * FROM password_reset_tokens WHERE token = $1 AND expires_at > NOW() AND used = FALSE',
      [token]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error validating password reset token:', error);
    return null;
  }
};

// Mark password reset token as used
export const markPasswordResetTokenAsUsed = async (token) => {
  if (!(await ensureDbReady())) return false;
  try {
    const result = await pool.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE token = $1',
      [token]
    );
    return result.rowCount > 0;
  } catch (error) {
    console.error('Error marking token as used:', error);
    return false;
  }
};

// Cleanup expired password reset tokens
export const cleanupExpiredPasswordResetTokens = async () => {
  if (!(await ensureDbReady())) return 0;
  try {
    const result = await pool.query(
      'DELETE FROM password_reset_tokens WHERE expires_at <= NOW() OR used = TRUE'
    );
    return result.rowCount;
  } catch (error) {
    console.error('Error cleaning up password reset tokens:', error);
    return 0;
  }
};

// Update admin password
export const updateAdminPassword = async (adminId, newPassword) => {
  if (!(await ensureDbReady())) return false;
  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const result = await pool.query(
      'UPDATE admins SET password = $1 WHERE id = $2',
      [hashedPassword, adminId]
    );
    return result.rowCount > 0;
  } catch (error) {
    console.error('Error updating admin password:', error);
    return false;
  }
};

