// =====================================================================
// Verificador de charset/collation das tabelas (acentos, ordenação e comparação de textos).
//
// Bancos criados antes desta versão podem ter tabelas com collations diferentes (ex.: utf8mb4_0900_ai_ci nas antigas e
// utf8mb4_unicode_ci nas novas). Isso pode causar o erro "Illegal mix of collations" em consultas que comparam textos
// de tabelas diferentes. O padrão do projeto é utf8mb4 + utf8mb4_unicode_ci.
//
// Uso (pasta backend; banco definido em backend/.env ou nas variáveis de ambiente):
//   node database/migracoes/verificar-collation.js          -> SÓ RELATÓRIO (não altera nada)
//   node database/migracoes/verificar-collation.js --sim    -> converte as tabelas utf8mb4 que estão fora do padrão
//
// Segurança:
//   - só converte tabelas que JÁ são utf8mb4 (muda apenas a regra de comparação; o texto gravado não muda);
//   - tabelas em outro charset (ex.: latin1) NÃO são tocadas: converter poderia estragar acentos — faça à mão, com backup;
//   - antes de converter, imprime os comandos para voltar à collation original;
//   - se a troca de collation gerar valores repetidos em uma coluna única (ex.: dois e-mails que passam a ser "iguais"),
//     o MySQL recusa a alteração daquela tabela e nada é perdido.
// Faça BACKUP antes de usar --sim.
// =====================================================================
const { pool } = require('../../src/config/db');

const ALVO_CHARSET = 'utf8mb4';
const ALVO_COLLATION = 'utf8mb4_unicode_ci';

(async () => {
  const executar = process.argv.includes('--sim');
  const [[db]] = await pool.query('SELECT DATABASE() AS nome, @@collation_database AS padrao');
  console.log(`Banco: ${process.env.DB_HOST || 'localhost'} / ${db.nome} (padrão do banco: ${db.padrao})\n`);
  const [tabelas] = await pool.query(
    `SELECT t.TABLE_NAME AS nome, t.TABLE_COLLATION AS col, c.CHARACTER_SET_NAME AS charset
       FROM information_schema.TABLES t JOIN information_schema.COLLATION_CHARACTER_SET_APPLICABILITY c ON c.COLLATION_NAME = t.TABLE_COLLATION
      WHERE t.TABLE_SCHEMA = DATABASE() AND t.TABLE_TYPE = 'BASE TABLE' ORDER BY t.TABLE_NAME`);
  const converter = [], manual = [];
  for (const t of tabelas) {
    const ok = t.col === ALVO_COLLATION;
    console.log(`${ok ? '✔' : '•'} ${t.nome.padEnd(22)} ${t.col}`);
    if (ok) continue;
    if (t.charset === ALVO_CHARSET) converter.push(t); else manual.push(t);
  }
  if (!converter.length && !manual.length) { console.log('\nTudo no padrão. Nada a fazer.'); return pool.end(); }
  if (manual.length) console.log(`\n⚠️ Charset diferente de utf8mb4 (NÃO convertidas automaticamente; exigem conversão manual com backup): ${manual.map((t) => t.nome).join(', ')}`);
  if (converter.length) {
    console.log(`\nPara voltar à collation original depois (guarde estes comandos):`);
    for (const t of converter) console.log(`  ALTER TABLE \`${t.nome}\` CONVERT TO CHARACTER SET ${t.charset} COLLATE ${t.col};`);
  }
  if (!executar) { console.log(`\nSIMULAÇÃO: nada foi alterado. ${converter.length} tabela(s) podem ser convertidas com --sim (faça backup antes).`); return pool.end(); }
  for (const t of converter) {
    try {
      await pool.query(`ALTER TABLE \`${t.nome}\` CONVERT TO CHARACTER SET ${ALVO_CHARSET} COLLATE ${ALVO_COLLATION}`);
      console.log(`✅ ${t.nome}: convertida`);
    } catch (e) { console.log(`❌ ${t.nome}: não convertida (${e.message}). Os dados continuam como estavam.`); }
  }
  await pool.end();
})().catch((e) => { console.error('❌ Erro:', e.message); process.exit(1); });
