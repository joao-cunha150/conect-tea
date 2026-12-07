// Gera database/banco-completo.sql = schema.sql + catálogo original (frontend/js/catalog.js) + Biblioteca ampliada (migrações 002 a 004) + contas de teste.
// Também gera banco-completo-nuvem.sql (sem CREATE DATABASE/USE e sem contas de teste). Para quem já tem um banco, use as migrações em database/migracoes/.
// Uso (pasta backend):  node database/gerar-banco-completo.js
const fs = require('fs'), vm = require('vm'), path = require('path'), bcrypt = require('bcryptjs');
const q = (s) => "'" + String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../../frontend/js/catalog.js'), 'utf8') + ';this.R=CATALOG_RESOURCES;this.T=CATALOG_THEMES', ctx);
const { R, T } = ctx;

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');   // schema.sql já usa external_url VARCHAR(600)
// Biblioteca ampliada: as migrações de dados (idempotentes) entram no instalador, para o banco novo já nascer com todos os materiais.
// (a 010 preenche os metadados e a 015 as capas de todos os materiais inseridos antes; as colunas já vêm do schema.sql)
const MIGRACOES_BIBLIOTECA = ['002-biblioteca-ampliada.sql', '003-biblioteca-ampliada-2.sql', '004-biblioteca-ampliada-3.sql', '010-metadados-biblioteca.sql', '015-capas-biblioteca.sql'];
const ampliada = MIGRACOES_BIBLIOTECA.map((f) => `\n-- ---------- Biblioteca ampliada (migracoes/${f}) ----------\n` + fs.readFileSync(path.join(__dirname, 'migracoes', f), 'utf8')).join('');
const totalAmpliada = (ampliada.match(/INSERT INTO resources/g) || []).length;
const nTabelas = (schema.match(/CREATE TABLE IF NOT EXISTS/g) || []).length;
const cats = `INSERT INTO categories (id, name, slug, color, icon) VALUES\n${T.map(t => `(${t.id}, ${q(t.name)}, ${q(t.slug)}, ${q(t.color)}, ${q(t.icon)})`).join(',\n')};\n`;
const res = `INSERT INTO resources (id, title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at) VALUES\n${R.map(r => `(${r.id}, ${q(r.title)}, ${q(r.summary)}, ${q(r.content)}, ${q(r.type)}, ${T.find(t => t.slug === r.theme).id}, ${r.url ? q(r.url) : 'NULL'}, ${r.min}, 1, ${r.views || 0}, NOW() - INTERVAL ${r.days || 30} DAY)`).join(',\n')};\n`;
const users = [['Administrador Demo', 'admin@conecttea.local', 'admin123', 'admin'], ['João Demo', 'demo@conecttea.local', '123456', 'user'], ['Profissional Demo', 'profissional@conecttea.local', '123456', 'professional']];
const usr = `INSERT INTO users (id, name, email, password_hash, role) VALUES\n${users.map((u, i) => `(${i + 1}, ${q(u[0])}, ${q(u[1])}, ${q(bcrypt.hashSync(u[2], 10))}, ${q(u[3])})`).join(',\n')};\nINSERT INTO user_settings (user_id) VALUES (1), (2), (3);\n`;

const header = `-- =====================================================================
-- ARQUIVO GERADO por database/gerar-banco-completo.js — NÃO EDITE À MÃO (altere schema.sql ou o catálogo e rode npm run db:gerar).
-- CONECT TEA — BANCO COMPLETO (MySQL 8 / MariaDB 10.5+ / TiDB)
-- SOMENTE PARA USO LOCAL E TESTES: contém contas de teste com senhas públicas. Em servidor publicado use banco-completo-nuvem.sql.
-- Rode este arquivo INTEIRO uma vez. Ele:
--   1) cria o banco conect_tea e as ${nTabelas} tabelas;
--   2) cadastra os temas e os materiais do site: ${R.length} do catálogo original + ${totalAmpliada} da Biblioteca ampliada;
--   3) cria 3 contas de teste (senhas criptografadas):
--        admin@conecttea.local / admin123
--        demo@conecttea.local / 123456
--        profissional@conecttea.local / 123456
-- Em serviços online (Aiven, TiDB, Railway...) NÃO use este arquivo: use banco-completo-nuvem.sql
-- (sem CREATE DATABASE/USE e sem contas de teste; veja docs/13-deploy-vercel.md).
-- =====================================================================
`;
const corpo = `\n-- ---------- Catálogo ----------\nSET NAMES utf8mb4;\n${cats}\n${res}\n${ampliada}\n-- ---------- Contas de teste ----------\n${usr}`;
fs.writeFileSync(path.join(__dirname, 'banco-completo.sql'), header + schema + corpo);
// Versão para bancos em nuvem (Aiven, TiDB...): o banco já existe, então sem CREATE DATABASE/USE.
const schemaNuvem = schema.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;\s*USE \w+;/, '');
const headerNuvem = header.replace('Rode este arquivo INTEIRO uma vez.', 'VERSÃO PARA NUVEM (Aiven/TiDB/Railway): rode este arquivo INTEIRO no banco que o serviço criou.');
// A versão da nuvem NÃO cria contas de teste (senhas conhecidas em site público = risco).
// O administrador real é criado depois com:  node database/criar-admin.js
const headerNuvemSemContas = headerNuvem.split('\n')
  .filter((linha) => !/^--\s+(admin|demo|profissional)@conecttea\.local/.test(linha))
  .filter((linha) => !/^-- (Em serviços online|\(sem CREATE DATABASE|SOMENTE PARA USO LOCAL)/.test(linha))   // avisos que só valem para o arquivo local
  .map((linha) => linha.startsWith('--   3)') ? '--   3) NÃO cria contas de teste. Crie o administrador com: node database/criar-admin.js' : (linha.startsWith('--   1)') ? '--   1) cria as ' + nTabelas + ' tabelas (o banco já deve existir; veja docs/13-deploy-vercel.md);' : linha))
  .join('\n');
const corpoNuvem = `\n-- ---------- Catálogo ----------\nSET NAMES utf8mb4;\n${cats}\n${res}\n${ampliada}`;
fs.writeFileSync(path.join(__dirname, 'banco-completo-nuvem.sql'), (headerNuvemSemContas + schemaNuvem + corpoNuvem).replace(/\s+$/, '\n'));   // termina com uma única quebra de linha
console.log('banco-completo-nuvem.sql gerado SEM contas de teste');
console.log('banco-completo.sql gerado:', nTabelas, 'tabelas,', T.length, 'temas,', R.length, '+', totalAmpliada, 'recursos,', users.length, 'contas');
