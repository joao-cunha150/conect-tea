const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });   // sempre backend/.env, de qualquer pasta
const fs = require('fs');
const path = require('path');

// Trava de segurança para testes locais: com SOMENTE_BANCO_LOCAL=true o servidor se recusa a usar qualquer banco que não seja
// localhost (evita tocar o banco de nuvem por engano se alguma variável DB_* ficar sem definir e o .env for usado).
if (process.env.SOMENTE_BANCO_LOCAL === 'true' && !/^(localhost|127\.0\.0\.1|::1)$/.test(process.env.DB_HOST || 'localhost')) {
  throw new Error('SOMENTE_BANCO_LOCAL=true, mas DB_HOST não é local. Defina DB_HOST=127.0.0.1 neste terminal.');
}

const needsSSL =
  process.env.DB_SSL === 'true' ||
  /aivencloud\.com|planetscale|render\.com|railway\.app|tidbcloud\.com|rlwy\.net/.test(process.env.DB_HOST || '');

let sslConfig = undefined;

if (needsSSL) {
  // Ordem: 1) ca.pem na pasta backend (uso local); 2) variável DB_SSL_CA com o texto do certificado (ex.: Vercel, onde o
  // arquivo não vai para o GitHub); 3) certificados públicos do sistema (TiDB Cloud usa uma CA pública). Sempre verificando
  // o servidor. Só desliga a verificação se DB_SSL_INSECURE=true for definido de propósito.
  try {
    sslConfig = { ca: fs.readFileSync(path.join(__dirname, '../../ca.pem')), rejectUnauthorized: true };
  } catch (_) {
    const caEnv = String(process.env.DB_SSL_CA || '').replace(/\\n/g, '\n').trim();
    sslConfig = caEnv ? { ca: caEnv, rejectUnauthorized: true } : { minVersion: 'TLSv1.2', rejectUnauthorized: process.env.DB_SSL_INSECURE !== 'true' };
  }
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'conect_tea',
  charset: 'utf8mb4',
  ssl: sslConfig,
  waitForConnections: true,
  connectionLimit: process.env.VERCEL ? 3 : 10,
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