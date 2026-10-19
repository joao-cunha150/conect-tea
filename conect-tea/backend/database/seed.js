// ============================================================================
// seed.js — cria o banco de dados inteiro (tabelas + dados) via Node.js,
// sem depender do terminal do MySQL.
//
// Por que isso existe: no Windows, rodar
//   mysql -u root -p < schema.sql
// às vezes corrompe os acentos (vira "?" ou "Ã©"), porque o PowerShell/cmd
// usa uma "página de código" diferente de UTF-8 ao ler o arquivo antes de
// mandar pro MySQL. Esse script lê o arquivo .sql direto em Node (que já lê
// como UTF-8 por padrão) e envia pro banco usando o driver mysql2 com
// charset utf8mb4 forçado — então não tem como os acentos corromperem.
//
// Como usar:
//   cd backend
//   npm install
//   copy .env.example .env    (edite a senha do MySQL nesse arquivo)
//   npm run seed
// ============================================================================

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const sqlPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8'); // Node lê como UTF-8 de verdade, sem depender do SO

  console.log('🔌 Conectando ao MySQL em', process.env.DB_HOST || 'localhost', '...');

  const needsSSL =
    process.env.DB_SSL === 'true' ||
    /aivencloud\.com|planetscale|render\.com|railway\.app/.test(process.env.DB_HOST || '');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    charset: 'utf8mb4',
    ssl: needsSSL ? { rejectUnauthorized: false } : undefined,
    multipleStatements: true, // necessário para rodar o arquivo inteiro de uma vez
  });

  console.log('📦 Importando schema.sql (tabelas + dados iniciais)...');
  await connection.query(sql);
  console.log('✅ Banco de dados criado e populado com sucesso!');

  // Confirma que os acentos foram gravados corretamente
  await connection.query('USE conect_tea');
  const [rows] = await connection.query(
    "SELECT title, summary FROM resources WHERE title LIKE 'Estrat%' LIMIT 1"
  );
  if (rows.length) {
    console.log('🔎 Teste de acentuação:', rows[0].title, '—', rows[0].summary);
    if (rows[0].title.includes('?') || rows[0].title.includes('Ã')) {
      console.warn('⚠️  Ainda há sinais de corrupção de acentos. Verifique se o arquivo schema.sql não foi editado/salvo em outro encoding.');
    } else {
      console.log('✅ Acentuação está correta!');
    }
  }

  await connection.end();
  console.log('\n🎉 Pronto! Login administrador:');
  console.log('   Email: admin@conecttea.com');
  console.log('   Senha: Admin@123');
}

main().catch((err) => {
  console.error('❌ Erro ao importar o banco:', err.message);
  console.error('   Confira DB_HOST / DB_USER / DB_PASSWORD / DB_PORT no arquivo backend/.env');
  process.exit(1);
});
