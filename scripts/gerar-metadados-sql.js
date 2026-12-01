// Gera backend/database/migracoes/010-metadados-biblioteca.sql a partir de frontend/js/catalog-meta.js.
// Os metadados (público, faixa etária, etapa de ensino, instituição, idioma, acesso gratuito) passam a viver no banco,
// editáveis pelo formulário do admin. A migração só ACRESCENTA colunas e só PREENCHE materiais ainda sem metadados
// (WHERE meta_audiences IS NULL): rodar de novo nunca sobrescreve o que o admin editou.
// Uso (raiz do projeto): node scripts/gerar-metadados-sql.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const FRONT = path.join(__dirname, '..', 'frontend', 'js');
const ctx = { console }; ctx.window = ctx; ctx.document = { addEventListener() {}, querySelector() { return null; } };
vm.createContext(ctx);
for (const f of ['catalog.js', 'catalog-ampliado.js', 'catalog-ampliado-2.js', 'catalog-ampliado-3.js', 'catalog-meta.js']) {
  vm.runInContext(fs.readFileSync(path.join(FRONT, f), 'utf8') + ';this.R = CATALOG_RESOURCES;', ctx);
}
const R = ctx.R, META = ctx.CATALOG_META;

// MESMA normalização de frontend/js/pages/biblioteca.js (nUrl / nTit), para achar o metadado de cada material.
const nUrl = (u) => { u = String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, ''); if (/^(youtube\.com\/watch|youtu\.be\/)/.test(u)) { const m = u.match(/[?&]v=([\w-]{6,})/) || u.match(/youtu\.be\/([\w-]{6,})/); return 'yt:' + (m ? m[1] : u); } return u.replace(/[?#].*$/, '').replace(/\/+$/, ''); };
const nTit = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const q = (s) => "'" + String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";

// Valores aceitos (os mesmos que a API valida em backend/src/utils/validators.js -> META_*).
const AUD = ['autista', 'suspeita', 'familia', 'jovem', 'adulto', 'professor', 'saude', 'cuidador', 'aprender', 'convive', 'inclusao'];
const AGE = ['todas', 'infancia', 'adolescencia', 'adulto'], STAGE = ['todas', 'infantil', 'fundamental', 'medio', 'superior'], LANG = ['pt', 'en', 'es'];

const updates = []; let semMeta = 0;
for (const r of R) {
  const m = META[r.url ? nUrl(r.url) : 'T:' + nTit(r.title)];
  if (!m) { semMeta++; continue; }
  const aud = (m.aud || []).filter((a) => AUD.includes(a));
  if (!AGE.includes(m.age) || !STAGE.includes(m.stage) || !LANG.includes(m.lang)) throw new Error('valor fora da lista em: ' + r.title);
  const where = r.url ? `external_url = ${q(r.url)}` : `title = ${q(r.title)} AND (external_url IS NULL OR external_url = '')`;
  updates.push(`UPDATE resources SET meta_audiences = ${q(aud.join(','))}, meta_age = ${q(m.age)}, meta_stage = ${q(m.stage)}, meta_institution = ${m.inst ? q(String(m.inst).slice(0, 255)) : 'NULL'}, meta_language = ${q(m.lang)}, meta_free = ${m.free ? 1 : 'NULL'} WHERE ${where} AND meta_audiences IS NULL;`);
}

const add = (col, def) => `SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = '${col}');
SET @sql := IF(@existe = 0, 'ALTER TABLE resources ADD COLUMN ${col} ${def}', 'SELECT ''${col} já existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;`;

const sql = `-- =====================================================================
-- ARQUIVO GERADO por scripts/gerar-metadados-sql.js — NÃO EDITE À MÃO.
-- Migração 010 — Metadados da Biblioteca no banco (SÓ ACRESCENTA; não altera nem apaga dados existentes)
--
--   Novas colunas em resources (todas opcionais):
--     meta_audiences   públicos, separados por vírgula (ex.: "autista,familia")
--     meta_age         faixa etária: todas | infancia | adolescencia | adulto
--     meta_stage       etapa de ensino: todas | infantil | fundamental | medio | superior
--     meta_institution instituição ou autor
--     meta_language    idioma: pt | en | es
--     meta_free        1 = acesso gratuito confirmado; NULL = não informado
--   Depois preenche os ${updates.length} materiais do catálogo do site que ainda não têm metadados
--   (só onde meta_audiences IS NULL: rodar de novo não sobrescreve edições feitas pelo admin).
--
-- Antes desta migração o site continua funcionando: a Biblioteca usa os metadados do arquivo frontend/js/catalog-meta.js.
-- Idempotente. Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 010-metadados-biblioteca-desfazer.sql (remove as colunas — e com elas metadados editados no admin).
-- Faça BACKUP antes e teste em um banco de teste.
-- =====================================================================

SET NAMES utf8mb4;

${add('meta_audiences', 'VARCHAR(255) NULL DEFAULT NULL')}
${add('meta_age', 'VARCHAR(20) NULL DEFAULT NULL')}
${add('meta_stage', 'VARCHAR(20) NULL DEFAULT NULL')}
${add('meta_institution', 'VARCHAR(255) NULL DEFAULT NULL')}
${add('meta_language', 'VARCHAR(5) NULL DEFAULT NULL')}
${add('meta_free', 'TINYINT(1) NULL DEFAULT NULL')}

-- ---------- Metadados dos materiais do catálogo ----------
${updates.join('\n')}
`;
const destino = path.join(__dirname, '..', 'backend', 'database', 'migracoes', '010-metadados-biblioteca.sql');
fs.writeFileSync(destino, sql);
console.log(`010-metadados-biblioteca.sql gerado: ${updates.length} materiais com metadados, ${semMeta} sem metadados no catálogo.`);
