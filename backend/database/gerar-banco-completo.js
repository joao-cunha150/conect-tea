// Gera database/banco-completo.sql = schema.sql + catálogo (frontend/js/catalog.js) + contas de teste.
// Uso (pasta backend):  node database/gerar-banco-completo.js
const fs = require('fs'), vm = require('vm'), path = require('path'), bcrypt = require('bcryptjs');
const q = (s) => "'" + String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../../frontend/js/catalog.js'), 'utf8') + ';this.R=CATALOG_RESOURCES;this.T=CATALOG_THEMES', ctx);
const { R, T } = ctx;

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8').replace(/external_url\s+VARCHAR\(255\)/, 'external_url  VARCHAR(600)');
const cats = `INSERT INTO categories (id, name, slug, color, icon) VALUES\n${T.map(t => `(${t.id}, ${q(t.name)}, ${q(t.slug)}, ${q(t.color)}, ${q(t.icon)})`).join(',\n')};\n`;
const res = `INSERT INTO resources (id, title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at) VALUES\n${R.map(r => `(${r.id}, ${q(r.title)}, ${q(r.summary)}, ${q(r.content)}, ${q(r.type)}, ${T.find(t => t.slug === r.theme).id}, ${r.url ? q(r.url) : 'NULL'}, ${r.min}, 1, ${r.views || 0}, NOW() - INTERVAL ${r.days || 30} DAY)`).join(',\n')};\n`;
const users = [['Administrador Demo', 'admin@conecttea.local', 'admin123', 'admin'], ['João Demo', 'demo@conecttea.local', '123456', 'user'], ['Profissional Demo', 'profissional@conecttea.local', '123456', 'professional']];
const usr = `INSERT INTO users (id, name, email, password_hash, role) VALUES\n${users.map((u, i) => `(${i + 1}, ${q(u[0])}, ${q(u[1])}, ${q(bcrypt.hashSync(u[2], 10))}, ${q(u[3])})`).join(',\n')};\nINSERT INTO user_settings (user_id) VALUES (1), (2), (3);\n`;

const header = `-- =====================================================================
-- CONECT TEA — BANCO COMPLETO (MySQL 8 / MariaDB 10.5+)
-- Rode este arquivo INTEIRO uma vez. Ele:
--   1) cria o banco conect_tea e as 11 tabelas;
--   2) cadastra ${T.length} temas e ${R.length} materiais (mesmo catálogo do site);
--   3) cria 3 contas de teste (senhas criptografadas):
--        admin@conecttea.local / admin123
--        demo@conecttea.local / 123456
--        profissional@conecttea.local / 123456
-- Em serviços online (Aiven, TiDB, Railway...) o banco já existe: apague as
-- linhas CREATE DATABASE e USE logo abaixo (veja DEPLOY-VERCEL.md).
-- =====================================================================
`;
const corpo = `\n-- ---------- Catálogo ----------\nSET NAMES utf8mb4;\n${cats}\n${res}\n-- ---------- Contas de teste ----------\n${usr}`;
fs.writeFileSync(path.join(__dirname, 'banco-completo.sql'), header + schema + corpo);
// Versão para bancos em nuvem (Aiven, TiDB...): o banco já existe, então sem CREATE DATABASE/USE.
const schemaNuvem = schema.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;\s*USE \w+;/, '');
const headerNuvem = header.replace('Rode este arquivo INTEIRO uma vez.', 'VERSÃO PARA NUVEM (Aiven/TiDB/Railway): rode este arquivo INTEIRO no banco que o serviço criou.');
// A versão da nuvem NÃO cria contas de teste (senhas conhecidas em site público = risco).
// O administrador real é criado depois com:  node database/criar-admin.js
const headerNuvemSemContas = headerNuvem.split('\n')
  .filter((linha) => !/^--\s+(admin|demo|profissional)@conecttea\.local/.test(linha))
  .map((linha) => linha.startsWith('--   3)') ? '--   3) NÃO cria contas de teste. Crie o administrador com: node database/criar-admin.js' : linha)
  .join('\n');
const corpoNuvem = `\n-- ---------- Catálogo ----------\nSET NAMES utf8mb4;\n${cats}\n${res}`;
fs.writeFileSync(path.join(__dirname, 'banco-completo-nuvem.sql'), headerNuvemSemContas + schemaNuvem + corpoNuvem);
console.log('banco-completo-nuvem.sql gerado SEM contas de teste');
console.log('banco-completo.sql gerado:', T.length, 'temas,', R.length, 'recursos,', users.length, 'contas');
