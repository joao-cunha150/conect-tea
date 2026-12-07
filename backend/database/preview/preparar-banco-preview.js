// =====================================================================
// Prepara o BANCO EXCLUSIVO DE TESTES usado pelo Preview do Vercel.
//
// Uso (na raiz do projeto):
//   node backend/database/preview/preparar-banco-preview.js              -> SIMULAÇÃO: só confere e mostra o plano
//   node backend/database/preview/preparar-banco-preview.js --sim        -> executa
//   opções: --env=CAMINHO (padrão backend/.env.preview)   --novas-senhas (gera senhas novas para as contas fictícias)
//
// As credenciais vêm SOMENTE do arquivo indicado em --env (ignorado pelo Git e pelo Vercel). O script NÃO lê
// backend/.env nem as variáveis do terminal para conectar, então não há como "cair" no banco de produção por falta
// de uma variável. Senhas nunca são impressas.
//
// Travas de segurança (qualquer uma falhando = nada é feito):
//   1. O arquivo precisa ter DB_HOST, DB_PORT, DB_USER, DB_PASSWORD e DB_NAME.
//   2. Se o mesmo servidor + banco estiver em backend/.env (o banco principal), recusa.
//   3. O banco precisa estar VAZIO (nenhuma tabela) ou já ter a marca de testes (conect_ambiente = teste).
//      Banco com tabelas e sem a marca pode ser produção: recusa.
//
// O que faz (com --sim):
//   1. grava a marca "banco de testes" (antes de tudo, para que o banco nunca fique sem ela);
//   2. banco vazio: roda banco-completo-nuvem.sql (27 tabelas + 393 materiais + 15 temas, SEM contas e SEM dados pessoais);
//   3. aplica as migrações 007 → 014 na ordem (todas idempotentes; a 014 depende da 010);
//   4. mostra os verificadores 007–011 e 012–014;
//   5. cria (ou mantém) 3 contas FICTÍCIAS: administrador, profissional e usuário (@preview.example.com), com senhas
//      aleatórias gravadas só em backend/.env.preview.contas (ignorado pelo Git e pelo Vercel).
// =====================================================================
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

const RAIZ = path.join(__dirname, '..', '..', '..');
const DB_DIR = path.join(__dirname, '..');
const arg = (nome, padrao) => { const a = process.argv.find((x) => x.startsWith(`--${nome}=`)); return a ? a.split('=').slice(1).join('=') : padrao; };
const EXECUTAR = process.argv.includes('--sim');
const NOVAS_SENHAS = process.argv.includes('--novas-senhas');
const ARQ_ENV = path.resolve(RAIZ, arg('env', 'backend/.env.preview'));
const ARQ_CONTAS = path.join(RAIZ, 'backend', '.env.preview.contas');
const LOCAL = /^(localhost|127\.0\.0\.1|::1)$/;

const CONTAS = [
  { chave: 'ADMIN', name: 'Administrador Preview', email: 'admin@preview.example.com', role: 'admin' },
  { chave: 'PROFISSIONAL', name: 'Profissional Preview', email: 'profissional@preview.example.com', role: 'professional' },
  { chave: 'USUARIO', name: 'Usuário Preview', email: 'usuario@preview.example.com', role: 'user' },
];
const MIGRACOES = ['007-seguranca-sessoes-limites', '008-ajustes-estrutura', '009-materiais-citados-ia', '010-metadados-biblioteca',
  '011-avaliacao-respostas-ia', '012-mundo-tea', '013-minha-rotina', '014-fase2-conteudos-comunicador'];

function falha(msg) { console.error('❌ ' + msg + '\n   Nada foi alterado.'); process.exit(1); }
const mascarar = (host) => (LOCAL.test(host) ? host : host.replace(/^[^.]+/, '***'));
function senhaAleatoria() {
  // 20 caracteres, sempre com letra e número (fora das regras de senha comum)
  return 'Pv' + crypto.randomBytes(15).toString('base64url').replace(/[-_]/g, 'x').slice(0, 16) + '7q';
}
const lerSql = (arq) => fs.readFileSync(arq, 'utf8');

(async () => {
  // ---- 1. credenciais só do arquivo do Preview ----
  if (!fs.existsSync(ARQ_ENV)) falha(`Arquivo não encontrado: ${path.relative(RAIZ, ARQ_ENV)}. Crie-o com DB_HOST, DB_PORT, DB_USER, DB_PASSWORD e DB_NAME do banco de TESTES (veja docs/22-preview-banco-de-teste.md).`);
  const cfg = dotenv.parse(fs.readFileSync(ARQ_ENV));
  for (const k of ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_NAME']) if (!String(cfg[k] || '').trim()) falha(`${k} ausente em ${path.relative(RAIZ, ARQ_ENV)}.`);
  if (!('DB_PASSWORD' in cfg) || (!cfg.DB_PASSWORD && !LOCAL.test(cfg.DB_HOST))) falha(`DB_PASSWORD ausente em ${path.relative(RAIZ, ARQ_ENV)}.`);

  // ---- 2. não pode ser o banco do backend/.env ----
  const principal = path.join(RAIZ, 'backend', '.env');
  if (fs.existsSync(principal)) {
    const p = dotenv.parse(fs.readFileSync(principal));
    const mesmo = (k, padrao) => String(p[k] || padrao).trim().toLowerCase() === String(cfg[k] || padrao).trim().toLowerCase();
    if (mesmo('DB_HOST', 'localhost') && mesmo('DB_PORT', '3306') && mesmo('DB_NAME', 'conect_tea')) {
      falha('O servidor e o banco do Preview são os MESMOS de backend/.env. O banco de testes precisa ser outro.');
    }
  }

  const conn = await mysql.createConnection({
    host: cfg.DB_HOST.trim(), port: Number(cfg.DB_PORT), user: cfg.DB_USER.trim(), password: cfg.DB_PASSWORD || '',
    database: cfg.DB_NAME.trim(), charset: 'utf8mb4', multipleStatements: true, connectTimeout: 15000,
    ssl: LOCAL.test(cfg.DB_HOST.trim()) ? undefined
      : (cfg.DB_SSL_CA ? { ca: cfg.DB_SSL_CA.replace(/\\n/g, '\n'), rejectUnauthorized: true } : { minVersion: 'TLSv1.2', rejectUnauthorized: true }),
  }).catch((e) => falha('Não foi possível conectar ao banco de testes: ' + e.message));

  try {
    // ---- 3. banco vazio ou já marcado como de testes ----
    const [[{ nome }]] = await conn.query('SELECT DATABASE() AS nome');
    const [tabs] = await conn.query('SELECT TABLE_NAME AS t FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()');
    const tabelas = tabs.map((r) => r.t);
    let marca = null;
    if (tabelas.includes('conect_ambiente')) {
      const [m] = await conn.query("SELECT valor FROM conect_ambiente WHERE chave = 'banco'");
      marca = m[0] ? m[0].valor : null;
    }
    console.log(`Banco de testes: ${mascarar(cfg.DB_HOST.trim())}:${cfg.DB_PORT} / ${nome}  (${tabelas.length} tabela(s), marca: ${marca || 'nenhuma'})`);
    const vazio = tabelas.length === 0;
    if (!vazio && marca !== 'teste') {
      falha(`O banco "${nome}" já tem ${tabelas.length} tabela(s) e NÃO tem a marca de testes: pode ser um banco de produção ou com dados reais. Use um banco novo e vazio.`);
    }

    const plano = [
      'gravar a marca "banco de testes" (conect_ambiente = teste)',
      vazio ? 'instalar banco-completo-nuvem.sql (estrutura + catálogo, sem contas e sem dados pessoais)' : 'instalador: pular (o banco já está instalado)',
      'aplicar as migrações ' + MIGRACOES.map((m) => m.slice(0, 3)).join(' → '),
      'conferir com os verificadores 007–011 e 012–014',
      `contas fictícias: ${CONTAS.map((c) => c.email).join(', ')}`,
    ];
    console.log('Plano:\n' + plano.map((p, i) => `  ${i + 1}. ${p}`).join('\n'));
    if (!EXECUTAR) { console.log('\nSIMULAÇÃO: nada foi alterado. Rode de novo com --sim para executar.'); return; }

    // ---- execução ----
    await conn.query(lerSql(path.join(__dirname, 'marcar-banco-de-teste.sql')));
    console.log('✔ marca de testes gravada');
    if (vazio) { await conn.query(lerSql(path.join(DB_DIR, 'banco-completo-nuvem.sql'))); console.log('✔ instalador aplicado'); }
    for (const m of MIGRACOES) { await conn.query(lerSql(path.join(DB_DIR, 'migracoes', `${m}.sql`))); console.log(`✔ migração ${m}`); }

    for (const v of ['verificar-007-011.sql', 'verificar-012-014.sql']) {
      const resultados = await conn.query(lerSql(path.join(DB_DIR, 'migracoes', v)));
      const conjuntos = resultados[0].filter((r) => Array.isArray(r));
      console.log(`\n${v}:`);
      for (const linhas of conjuntos) for (const l of linhas) console.log('  ' + Object.values(l).join(' | '));
    }

    // contas fictícias (senhas aleatórias; nunca impressas)
    const guardadas = fs.existsSync(ARQ_CONTAS) ? dotenv.parse(fs.readFileSync(ARQ_CONTAS)) : {};
    const linhas = ['# Contas FICTÍCIAS do banco de testes do Preview. Arquivo local: NÃO versionar, NÃO enviar ao Vercel.', `# Gerado em ${new Date().toISOString()}`];
    console.log('');
    for (const c of CONTAS) {
      const [[existe]] = await conn.query('SELECT id FROM users WHERE email = ?', [c.email]);
      let senha = guardadas[`PREVIEW_${c.chave}_SENHA`];
      if (existe && senha && !NOVAS_SENHAS) {
        console.log(`✔ conta mantida: ${c.email} (${c.role})`);
      } else {
        senha = senhaAleatoria();
        const hash = await bcrypt.hash(senha, 10);
        if (existe) await conn.query('UPDATE users SET password_hash = ?, role = ?, session_version = session_version + 1 WHERE id = ?', [hash, c.role, existe.id]);
        else await conn.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [c.name, c.email, hash, c.role]);
        console.log(`✔ conta ${existe ? 'com senha nova' : 'criada'}: ${c.email} (${c.role})`);
      }
      linhas.push(`PREVIEW_${c.chave}_EMAIL=${c.email}`, `PREVIEW_${c.chave}_SENHA=${senha}`);
    }
    fs.writeFileSync(ARQ_CONTAS, linhas.join('\n') + '\n', { mode: 0o600 });
    console.log(`  senhas guardadas em ${path.relative(RAIZ, ARQ_CONTAS)} (ignorado pelo Git e pelo Vercel)`);

    const [[cont]] = await conn.query(`SELECT (SELECT COUNT(*) FROM users) usuarios, (SELECT COUNT(*) FROM resources) materiais,
      (SELECT COUNT(*) FROM categories) temas, (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()) tabelas`);
    console.log(`\nPronto: ${cont.tabelas} tabelas, ${cont.materiais} materiais, ${cont.temas} temas, ${cont.usuarios} contas (todas fictícias).`);
  } finally {
    await conn.end();
  }
})().catch((e) => { console.error('❌ Erro:', e.message); process.exit(1); });
