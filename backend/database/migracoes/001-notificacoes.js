// =====================================================================
// Migração: persistência das NOTIFICAÇÕES no banco.
//   - tabela notification_reads (quais notificações cada usuário já marcou como lida)
//   - colunas user_settings.internal_notifications e user_settings.high_contrast
//
// É IDEMPOTENTE (pode rodar mais de uma vez) e não apaga nem altera dados existentes.
// Uso (na pasta backend; o banco é o definido em backend/.env ou nas variáveis de ambiente):
//   node database/migracoes/001-notificacoes.js          -> SIMULAÇÃO (mostra o que faria, não altera nada)
//   node database/migracoes/001-notificacoes.js --sim    -> executa de verdade
//
// Bancos novos criados com schema.sql / banco-completo*.sql já vêm com tudo isto: não precisam rodar.
// =====================================================================
const { pool } = require('../../src/config/db');

const COLUMNS = [
  ['internal_notifications', 'TINYINT(1) NOT NULL DEFAULT 1'],
  ['high_contrast', 'TINYINT(1) NOT NULL DEFAULT 0'],
];
const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS notification_reads (
  user_id         INT UNSIGNED NOT NULL,
  notification_id VARCHAR(50)  NOT NULL,
  read_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, notification_id),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB`;

(async () => {
  const executar = process.argv.includes('--sim');
  const [[db]] = await pool.query('SELECT DATABASE() AS nome');
  console.log(`Banco: ${process.env.DB_HOST || 'localhost'} / ${db.nome}`);

  const [tabela] = await pool.query("SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'notification_reads'");
  console.log(`- tabela notification_reads: ${tabela.length ? 'já existe' : 'FALTA criar'}`);
  const faltam = [];
  for (const [nome, def] of COLUMNS) {
    const [c] = await pool.query("SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'user_settings' AND column_name = ?", [nome]);
    console.log(`- coluna user_settings.${nome}: ${c.length ? 'já existe' : 'FALTA criar'}`);
    if (!c.length) faltam.push([nome, def]);
  }

  if (tabela.length && !faltam.length) { console.log('Nada a fazer: o banco já está atualizado.'); return pool.end(); }
  if (!executar) { console.log('SIMULAÇÃO: nada foi alterado. Rode de novo com --sim para executar.'); return pool.end(); }

  await pool.query(CREATE_TABLE);
  for (const [nome, def] of faltam) await pool.query(`ALTER TABLE user_settings ADD COLUMN ${nome} ${def}`);
  console.log(`✅ Migração concluída (tabela verificada; ${faltam.length} coluna(s) adicionada(s)).`);
  await pool.end();
})().catch((e) => { console.error('❌ Erro:', e.message); process.exit(1); });
