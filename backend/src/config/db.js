const mysql = require('mysql2/promise');
require('dotenv').config();

// Provedores gerenciados como Aiven, PlanetScale, etc. exigem conexão SSL.
// Isso liga o SSL automaticamente se detectar um host desses, ou se você
// forçar manualmente com DB_SSL=true no .env.
const needsSSL =
  process.env.DB_SSL === 'true' ||
  /aivencloud\.com|planetscale|render\.com|railway\.app|tidbcloud\.com|rlwy\.net/.test(process.env.DB_HOST || '');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'conect_tea',
  charset: 'utf8mb4',
  ssl: needsSSL ? { rejectUnauthorized: false } : undefined,
  waitForConnections: true,
  connectionLimit: process.env.VERCEL ? 3 : 10, // no Vercel cada função abre poucas conexões
  maxIdle: process.env.VERCEL ? 3 : 10,
  idleTimeout: 60000,
  queueLimit: 0,
  namedPlaceholders: true,
  dateStrings: true,
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('✅ Conectado ao MySQL com sucesso.');
  } catch (err) {
    console.error('❌ Falha ao conectar ao MySQL:', err.message);
  }
}

module.exports = { pool, testConnection };
