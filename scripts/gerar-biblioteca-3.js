// 3ª ampliação da Biblioteca + metadados de TODOS os materiais.
//   node scripts/gerar-biblioteca-3.js
// Entrada : scripts/biblioteca-3-dados.json  (materiais verificados em 22/11/2026: link aberto; vídeos e podcasts conferidos na própria plataforma;
//           PDFs conferidos pelo texto da primeira página; títulos, autores e canais vêm das fontes, não foram digitados à mão)
// Saídas  : frontend/js/catalog-ampliado-3.js        novos materiais + 6 novos assuntos (CATALOG_THEMES.push)
//           frontend/js/catalog-meta.js              público, faixa etária, etapa, instituição, idioma e gratuidade de TODOS os materiais (inclusive os antigos)
//           backend/database/migracoes/004-biblioteca-ampliada-3.sql  (+ -desfazer)   só INSERT; nenhuma estrutura de tabela é alterada
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const FE = path.join(ROOT, 'frontend', 'js');

const NEW_THEMES = [
  { id: 10, slug: 'diagnostico', name: 'Diagnóstico e avaliação', short: 'Diagnóstico', color: '#4FB7A5', icon: 'search', desc: 'Sinais, avaliação profissional, rastreamento e diagnóstico em todas as idades.' },
  { id: 11, slug: 'vozes', name: 'Neurodiversidade e vozes autistas', short: 'Vozes autistas', color: '#D9669E', icon: 'star', desc: 'Relatos, histórias e perspectivas de pessoas autistas e o paradigma da neurodiversidade.' },
  { id: 12, slug: 'trabalho', name: 'Trabalho e carreira', short: 'Trabalho', color: '#5A7BE8', icon: 'checkCircle', desc: 'Inclusão profissional, direitos do trabalhador e preparação para o emprego.' },
  { id: 13, slug: 'tecnologia', name: 'Tecnologia e apoios', short: 'Tecnologia', color: '#3FA6D9', icon: 'smartphone', desc: 'Tecnologia assistiva, aplicativos e recursos digitais de apoio.' },
  { id: 14, slug: 'mitos', name: 'Mitos e evidências', short: 'Mitos', color: '#C9A227', icon: 'lightbulb', desc: 'O que a ciência diz, o que é mito e como avaliar informações.' },
  { id: 15, slug: 'relacoes', name: 'Amizades e relações', short: 'Relações', color: '#F08C5A', icon: 'messageSquare', desc: 'Amizades, brincar, namoro, convivência e habilidades sociais.' },
];
const THEME_NAME = { entendendo: 'Entendendo o TEA', comunicacao: 'Comunicação', sensorial: 'Sensorial', rotina: 'Rotina', direitos: 'Direitos', educacao: 'Educação', 'vida-adulta': 'Vida adulta', 'bem-estar': 'Saúde e bem-estar', familia: 'Família', ...Object.fromEntries(NEW_THEMES.map((t) => [t.slug, t.name])) };
const LANG_NAME = { pt: 'português', en: 'inglês', es: 'espanhol' };
const nu = (u) => { u = String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, ''); if (/^(youtube\.com\/watch|youtu\.be\/)/.test(u)) { const m = u.match(/[?&]v=([\w-]{6,})/) || u.match(/youtu\.be\/([\w-]{6,})/); return 'yt:' + (m ? m[1] : u); } return u.replace(/[?#].*$/, '').replace(/\/+$/, ''); };
const nt = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const metaKey = (r) => (r.url ? nu(r.url) : 'T:' + nt(r.title));

// ---------- carrega o catálogo atual (106+ originais, 53, 13) ----------
const ctx = {}; vm.createContext(ctx);
vm.runInContext(['catalog.js', 'catalog-ampliado.js', 'catalog-ampliado-2.js'].map((f) => fs.readFileSync(path.join(FE, f), 'utf8').replace(/^const /gm, 'var ')).join('\n'), ctx);
const OLD = ctx.CATALOG_RESOURCES;

// ---------- novos materiais ----------
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'biblioteca-3-dados.json'), 'utf8'));
const AUTISTIC_AUTHORS = /Grandin|Higashida|Robison|Devon Price|Poe\b|Laura E\. James|Simone|Autistic Self Advocacy/i;
const ITEMS = DATA.map((d, i) => {
  const lang = LANG_NAME[d.lang] || 'português';
  const tema = THEME_NAME[d.theme];
  const dur = d.dur ? ` (${d.dur})` : '';
  const fonte = `Fonte e autoria: ${d.kind === 'yt' ? `canal ${d.org} no YouTube` : [d.authors, d.org].filter(Boolean).filter((x, k, a) => a.indexOf(x) === k).join(', ')}${d.year && d.kind === 'art' ? ` (${d.year})` : ''}. Idioma: ${lang}.`;
  let summary, extra;
  if (d.kind === 'art') { summary = `Artigo científico da revista ${d.org} (${d.year}) sobre ${d.topic}.`; extra = `Artigo científico em acesso aberto sobre ${d.topic}. Linguagem acadêmica: pode ser lido com apoio de um profissional ou de um familiar. Conteúdo informativo; não substitui avaliação profissional.`; }
  else if (d.kind === 'yt') { summary = `Vídeo${dur} do canal ${d.org}. Assunto: ${tema}.`; extra = `Vídeo sobre ${tema.toLowerCase()}. Confira sempre a fonte e, em caso de dúvida sobre saúde, converse com um profissional.`; }
  else if (d.kind === 'pod') { summary = `Podcast ${d.title}, de ${d.org}. Assunto: ${tema}.`; extra = 'Programa de podcast com vários episódios. Ouça os episódios que fizerem sentido para você.'; }
  else if (d.kind === 'ep') { summary = `Episódio do Introvertendo, podcast feito por pessoas autistas (${d.min} min). Assunto: ${tema}.`; extra = 'Episódio de um podcast feito por pessoas autistas: experiências e opiniões de quem vive o autismo, não orientação clínica.'; }
  else if (d.kind === 'ol') { const aut = AUTISTIC_AUTHORS.test(d.authors || '') ? ' Escrito por uma pessoa autista.' : ''; summary = `Livro de ${d.authors} (${d.year}).${aut} Assunto: ${tema}.`; extra = `Livro. A página de referência da obra está na Open Library; a leitura ou a compra dependem da biblioteca ou da loja.${aut}`; }
  else if (d.kind === 'cap') { summary = `Capítulo de livro aberto da Editora da UnB sobre ${tema.toLowerCase()}.`; extra = 'Capítulo de livro de acesso aberto, em linguagem acadêmica.'; }
  else { summary = d.what; extra = `${d.what} Orientações de caráter educativo; não substituem acompanhamento profissional.`; }
  const gratis = d.free ? ' Acesso gratuito confirmado em 22/11/2026.' : '';
  return {
    id: 500 + i, theme: d.theme, type: d.type, title: d.title, summary: summary.slice(0, 300), content: `${fonte} ${extra}${gratis}`.replace(/\s+/g, ' '),
    min: d.min || 20, url: d.url, days: 14 + ((i * 7) % 70), isNew: false,
    _meta: { aud: d.aud, age: d.age || 'todas', stage: d.stage || 'todas', inst: d.kind === 'yt' ? d.org : (d.org || ''), lang: d.lang || 'pt', free: d.free === true ? true : undefined },
  };
});
// segurança: nenhum link repetido nem igual aos existentes
const seen = new Map(OLD.filter((r) => r.url).map((r) => [nu(r.url), 'catálogo atual #' + r.id]));
for (const it of ITEMS) { const k = nu(it.url); if (seen.has(k)) { console.error('LINK REPETIDO:', it.title, '=', seen.get(k)); process.exit(1); } seen.set(k, it.id); }

// ---------- metadados dos materiais antigos (heurística transparente, pelo tema, título, tipo e domínio) ----------
const DOMAIN_INST = [[/planalto\.gov\.br/, 'Presidência da República (Planalto)'], [/bvsms\.saude\.gov\.br|gov\.br\/saude|saude\.gov\.br/, 'Ministério da Saúde'], [/gov\.br/, 'Governo federal (gov.br)'], [/educapes\.capes/, 'Acervo educapes (CAPES)'], [/scielo/, 'SciELO'], [/youtube\.com|youtu\.be/, 'YouTube'], [/introvertendo/, 'Introvertendo — Autismo por Autistas'], [/podcasts\.apple/, 'Apple Podcasts'], [/who\.int/, 'Organização Mundial da Saúde'], [/paho\.org/, 'OPAS/OMS'], [/cdc\.gov/, 'CDC (EUA)'], [/nimh\.nih/, 'NIMH (EUA)'], [/nhs\.uk/, 'NHS (Reino Unido)'], [/autism\.org\.uk/, 'National Autistic Society'], [/autismspeaks/, 'Autism Speaks'], [/fiocruz/, 'Fiocruz'], [/mpmg\.mp\.br/, 'Ministério Público de MG'], [/cnj\.jus/, 'CNJ'], [/faders\.rs/, 'FADERS (RS)'], [/ama\.org\.br/, 'AMA'], [/unesp/, 'UNESP'], [/usp\.br/, 'Universidade de São Paulo'], [/ufrgs/, 'UFRGS'], [/ufscar/, 'UFSCar'], [/mec\.gov|gov\.br\/mec/, 'MEC'], [/canalautismo/, 'Revista Autismo'], [/ludopia|iainclusiva|institutoneurosaber|inspiradospeloautismo/, 'Site especializado']];
const FREE_DOMAINS = /planalto|bvsms|gov\.br|educapes|scielo|youtube|youtu\.be|podcasts\.apple|introvertendo|who\.int|paho|cdc\.gov|nih\.gov|nhs\.uk|autism\.org\.uk|fiocruz|mpmg|cnj\.jus|faders|unesp|usp\.br|ufrgs|ufscar|\.jus\.br|\.mp\.br/;
function oldMeta(r) {
  const T = nt(`${r.title} ${r.summary} ${r.theme}`); const lang = /\(em inglês\)|Idioma:\s*inglês/i.test(`${r.title} ${r.content}`) ? 'en' : 'pt';
  // Regras conservadoras: só classifica quando o título/resumo diz algo claro; sem informação suficiente, o campo fica "todas" (sem classificação específica).
  const TT = nt(r.title + ' ' + r.summary); // sem o tema, para não "herdar" classificação só pelo assunto
  const aud = new Set();
  const edu = r.theme === 'educacao';
  if (edu || /professor|docente|educador|sala de aula|pedagog|\baee\b|escolar/.test(TT)) aud.add('professor');
  if (edu || r.theme === 'direitos' || /inclus|acessibil|mercado de trabalho|lei |decreto|direitos/.test(TT)) aud.add('inclusao');
  if (r.theme === 'familia' || /familia|\bpais\b|maes|familiar|irmaos|pais e/.test(TT)) aud.add('familia');
  if (/cuidador|cuidar de quem cuida|rede de apoio/.test(TT)) aud.add('cuidador');
  if (r.theme === 'vida-adulta' || /adultos?\b|vida adulta|universi|carreira|mercado de trabalho|trabalho como pessoa/.test(TT)) aud.add('adulto');
  if (/adolescente|adolescencia|puberdade/.test(TT)) aud.add('jovem');
  if (/diretriz|linha de cuidado|atencao primaria|atencao especializada|reabilitacao|protocolo|fonoaudiolog|clinic|tratamento|intervenco|equipe|saude mental|ansiedade|sono\b/.test(TT) || r.theme === 'bem-estar' && /ministerio da saude|cdc|nimh/.test(TT)) aud.add('saude');
  if (/primeiros sinais|sinais e sintomas|como perceber os sinais|diagnostic|rastreamento|avaliacao diagnostic|tardio/.test(TT)) aud.add('suspeita');
  if (!edu && (['sensorial', 'comunicacao', 'rotina', 'vida-adulta'].includes(r.theme) || /pessoas? autistas?\b|autistas\b|feito por autistas|masking|stims?\b|meltdown|shutdown|introvertendo|autonomia/.test(TT))) aud.add('autista');
  if (r.theme === 'entendendo' || /o que e o autismo|o que causa|introducao|mitos|conscientizacao/.test(TT)) { aud.add('aprender'); aud.add('convive'); }
  if (!aud.size) aud.add('aprender');
  if (aud.size === 1 && aud.has('autista')) aud.add('familia');
  let age = 'todas'; if (/adolesc|puberdade/.test(TT)) age = 'adolescencia'; else if (/\badultos?\b|vida adulta|universi|docente universiario|mercado de trabalho|trabalho como pessoa|encontrar um trabalho/.test(TT) || r.theme === 'vida-adulta') age = 'adulto'; else if (/crianca|infantil|infancia|pecs|\bpec\b|desfralde|brincadeira/.test(TT)) age = 'infancia';
  let stage = 'todas'; if (/educacao infantil|creche|pre escola/.test(TT)) stage = 'infantil'; else if (/universi|ensino superior|faculdade|academico|docente universiario|instituicoes de ensino superior/.test(TT)) stage = 'superior'; else if (/ensino medio/.test(TT)) stage = 'medio'; else if (/ensino fundamental|anos iniciais|anos finais/.test(TT)) stage = 'fundamental';
  let inst = ''; const fonte = /Fonte e autoria:\s*([^.]+)\./.exec(r.content || ''); if (fonte) inst = fonte[1].trim();
  if (!inst && r.url) { for (const [re, name] of DOMAIN_INST) if (re.test(r.url)) { inst = name; break; } if (!inst) { try { inst = new URL(r.url).hostname.replace(/^www\./, ''); } catch { /* sem link */ } } }
  if (!inst) inst = 'Conteúdo do Conect TEA';
  const free = !r.url ? true : (FREE_DOMAINS.test(r.url) || /Acesso gratuito/.test(r.content || '')) ? true : undefined;
  return { aud: [...aud].slice(0, 5), age, stage, inst, lang, free };
}
const META = {};
for (const r of OLD) META[metaKey(r)] = oldMeta(r);
for (const it of ITEMS) META[metaKey(it)] = it._meta;

// ---------- 1) catalog-ampliado-3.js ----------
const clean = ITEMS.map(({ _meta, ...r }) => r);
const head = `// ============================================================
// catalog-ampliado-3.js — 3ª ampliação da Biblioteca: ${clean.length} materiais (ids 500–${499 + clean.length}) e 6 novos assuntos
// Carrega DEPOIS de catalog.js, catalog-ampliado.js e catalog-ampliado-2.js, e ANTES de api.js. Nada do que já existia é alterado.
// Verificação (22/11/2026): links abertos; vídeos e podcasts conferidos na plataforma; PDFs conferidos pelo texto da 1ª página.
// Gerado por scripts/gerar-biblioteca-3.js a partir de scripts/biblioteca-3-dados.json.
// ============================================================
CATALOG_THEMES.push(...${JSON.stringify(NEW_THEMES, null, 1).replace(/\n/g, '\n ')});
CATALOG_RESOURCES.push(...`;
fs.writeFileSync(path.join(FE, 'catalog-ampliado-3.js'), head + JSON.stringify(clean, null, 1).replace(/\n/g, '\n ') + ');\n');

// ---------- 2) catalog-meta.js ----------
const metaOut = `// ============================================================
// catalog-meta.js — metadados de TODOS os materiais da Biblioteca (os antigos e os novos), sem alterar o catálogo original.
// Chave: link normalizado (ou "T:" + título, para os materiais sem link). Campos: aud (públicos), age (faixa etária), stage (etapa de ensino),
// inst (instituição ou autor), lang (idioma), free (true = acesso gratuito confirmado).
// Para os materiais anteriores à 3ª ampliação, os campos são sugestões automáticas pelo assunto, título e tipo (scripts/gerar-biblioteca-3.js).
// ============================================================
window.CATALOG_META = ${JSON.stringify(META)};
window.CATALOG_AUDIENCES = { autista: 'Pessoas autistas', suspeita: 'Quem suspeita ser autista', familia: 'Pais, mães e familiares', jovem: 'Crianças e adolescentes', adulto: 'Adultos autistas', professor: 'Professores e educação', saude: 'Psicólogos e saúde', cuidador: 'Cuidadores', aprender: 'Quem quer aprender', convive: 'Quem convive com autistas', inclusao: 'Quem trabalha com inclusão' };
`;
fs.writeFileSync(path.join(FE, 'catalog-meta.js'), metaOut);

// ---------- 3) migração SQL + desfazer ----------
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
let sql = `-- ============================================================
-- Migração ADITIVA 3: amplia a Biblioteca com ${clean.length} materiais verificados e 6 novos assuntos (22/11/2026).
-- Segura: só INSERT; nenhuma tabela ou coluna é alterada. Idempotente (assuntos e materiais só entram se ainda não existirem).
-- NÃO foi executada no banco de produção. Faça backup e rode primeiro em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/004-biblioteca-ampliada-3.sql
-- Para DESFAZER: backend/database/migracoes/004-biblioteca-ampliada-3-desfazer.sql
-- Público, faixa etária, etapa e idioma ficam no catálogo do frontend (js/catalog-meta.js), não no banco.
-- ============================================================
SET NAMES utf8mb4;

`;
for (const t of NEW_THEMES) sql += `INSERT INTO categories (name, slug, color, icon)\nSELECT ${q(t.name)}, ${q(t.slug)}, ${q(t.color)}, ${q(t.icon)} FROM DUAL\nWHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = ${q(t.slug)});\n\n`;
const catSql = (slug) => `(SELECT id FROM categories WHERE slug = ${q(slug)} LIMIT 1)`;
for (const i of clean) sql += `INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)\nSELECT ${q(i.title.slice(0, 200))}, ${q(i.summary)}, ${q(i.content)}, ${q(i.type)}, ${catSql(i.theme)}, ${q(i.url.slice(0, 600))}, ${i.min}, 1, 0, NOW() - INTERVAL ${i.days} DAY FROM DUAL\nWHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = ${q(i.url.slice(0, 600))});\n\n`;
fs.writeFileSync(path.join(ROOT, 'backend', 'database', 'migracoes', '004-biblioteca-ampliada-3.sql'), sql.trimEnd() + '\n');
fs.writeFileSync(path.join(ROOT, 'backend', 'database', 'migracoes', '004-biblioteca-ampliada-3-desfazer.sql'),
  `-- Desfaz a 3ª migração da Biblioteca: remove SÓ os ${clean.length} materiais inseridos por ela (identificados pelo link, que não existe em nenhum material anterior).\n-- Favoritos e histórico desses materiais são removidos junto (ON DELETE CASCADE). Depois remove os 6 assuntos novos, se ficaram sem materiais.\nDELETE FROM resources WHERE external_url IN (\n${clean.map((i) => '  ' + q(i.url.slice(0, 600))).join(',\n')}\n);\nDELETE FROM categories WHERE slug IN (${NEW_THEMES.map((t) => q(t.slug)).join(', ')}) AND id NOT IN (SELECT category_id FROM resources WHERE category_id IS NOT NULL);\n`);
console.log(`ok: ${clean.length} novos | metadados: ${Object.keys(META).length} materiais`);
