// =====================================================================
// Cria (ou promove) o administrador REAL e, opcionalmente, remove as contas demo.
//
// Uso (na pasta backend; o banco é o definido em backend/.env ou nas variáveis de ambiente):
//   ADMIN_EMAIL=voce@email.com ADMIN_NAME="Seu Nome" ADMIN_PASSWORD='uma-senha-forte' \
//     node database/criar-admin.js            -> SIMULAÇÃO (só mostra o que faria)
//   ... node database/criar-admin.js --sim    -> executa de verdade
//   ... node database/criar-admin.js --sim --remover-demo
//        -> também apaga admin@/demo@/profissional@conecttea.local (só depois de existir outro admin)
//
// A senha vem de variável de ambiente (não aparece no comando nem fica em arquivo).
// No PowerShell:  $env:ADMIN_PASSWORD='...'; node database/criar-admin.js --sim
// =====================================================================
const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/db');

const DEMO_EMAILS = ['admin@conecttea.local', 'demo@conecttea.local', 'profissional@conecttea.local'];
const COMUNS = /^(123456|12345678|password|senha|admin123|qwerty|conecttea)/i;

function falha(msg) { console.error('❌ ' + msg); process.exit(1); }

(async () => {
  const executar = process.argv.includes('--sim');
  const removerDemo = process.argv.includes('--remover-demo');
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const name = String(process.env.ADMIN_NAME || 'Administrador').trim();
  const password = String(process.env.ADMIN_PASSWORD || '');

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) falha('Defina ADMIN_EMAIL com um e-mail válido.');
  if (DEMO_EMAILS.includes(email)) falha('Use um e-mail real, não uma das contas demo.');
  if (password.length < 10 || COMUNS.test(password)) falha('ADMIN_PASSWORD deve ter pelo menos 10 caracteres e não pode ser uma senha comum.');
  if (Buffer.byteLength(password) > 72) falha('ADMIN_PASSWORD deve ter no máximo 72 bytes (limite do bcrypt).');

  const [[db]] = await pool.query('SELECT DATABASE() AS nome');
  console.log(`Banco: ${process.env.DB_HOST || 'localhost'} / ${db.nome}`);
  console.log(`Admin: ${email} (${name})${removerDemo ? ' | remover contas demo' : ''}`);
  if (!executar) { console.log('SIMULAÇÃO: nada foi alterado. Rode de novo com --sim para executar.'); return pool.end(); }

  const hash = await bcrypt.hash(password, 10);
  const [existe] = await pool.execute('SELECT id FROM users WHERE email = :email LIMIT 1', { email });
  let id;
  if (existe.length) {
    id = existe[0].id;
    await pool.execute("UPDATE users SET name = :name, password_hash = :hash, role = 'admin' WHERE id = :id", { name, hash, id });
    console.log(`✅ Conta existente promovida a admin e senha atualizada (id ${id}).`);
  } else {
    const [r] = await pool.execute("INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :hash, 'admin')", { name, email, hash });
    id = r.insertId;
    await pool.execute('INSERT IGNORE INTO user_settings (user_id) VALUES (:id)', { id });
    console.log(`✅ Admin criado (id ${id}).`);
  }

  if (removerDemo) {
    const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND email NOT IN (?)", [DEMO_EMAILS]);
    if (n < 1) falha('Não removi as contas demo: não há outro admin além delas.');
    const [r] = await pool.query('DELETE FROM users WHERE email IN (?)', [DEMO_EMAILS]);
    console.log(`🧹 Contas demo removidas: ${r.affectedRows}.`);
  }
  await pool.end();
})().catch((e) => { console.error('❌ Erro:', e.message); process.exit(1); });
