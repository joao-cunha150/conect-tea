// =====================================================================
// Trava de ambiente: impede que um deploy de TESTE (Preview do Vercel) use o banco de PRODUÇÃO,
// e que a produção use o banco de testes — mesmo se as variáveis DB_* forem cadastradas no lugar errado.
//
// Como funciona: o banco de testes tem uma MARCA gravada nele (tabela conect_ambiente, linha banco = teste),
// criada por backend/database/preview/marcar-banco-de-teste.sql. O banco de produção nunca tem essa marca.
//   • Preview/development no Vercel (VERCEL_ENV): a API só atende se o banco tiver a marca "teste".
//     Sem a marca (ex.: variáveis da produção por engano), TODAS as rotas /api respondem 503 antes de
//     qualquer leitura ou gravação de dados — a única consulta feita é a leitura da própria marca.
//   • Produção no Vercel: se o banco tiver a marca "teste", a API também se recusa (produção apontando
//     para o banco de testes). Banco sem a tabela = banco normal de produção: segue normalmente.
//   • Fora do Vercel (sua máquina, CI): nada muda, a menos que EXIGIR_BANCO_DE_TESTE=true (aí vale a regra do Preview).
// =====================================================================

const TABELA = 'conect_ambiente';
const REVERIFICAR_MS = 30 * 1000;   // depois de uma recusa, tenta de novo no máximo a cada 30 s

// 'production' | 'preview' | 'development' (Vercel) | 'local'
function ambienteImplantacao(env = process.env) {
  if (env.EXIGIR_BANCO_DE_TESTE === 'true') return 'preview';
  const v = String(env.VERCEL_ENV || '').trim().toLowerCase();
  if (v === 'production' || v === 'preview' || v === 'development') return v;
  return env.VERCEL ? 'production' : 'local';
}

// Decide se a API pode usar o banco, dado o ambiente e a marca lida do banco ('teste' ou null).
function decidir(ambiente, marca) {
  if (ambiente === 'local') return { ok: true };
  if (ambiente === 'production') {
    return marca === 'teste'
      ? { ok: false, motivo: 'a produção está apontando para o banco de TESTES (marca conect_ambiente = teste). Confira as variáveis DB_* de Production.' }
      : { ok: true };
  }
  // preview e development: exigem o banco marcado como de testes
  return marca === 'teste'
    ? { ok: true }
    : { ok: false, motivo: `deploy de ${ambiente} sem banco de testes: o banco configurado não tem a marca conect_ambiente = teste. Por segurança a API não lê nem grava dados nele (pode ser o banco de produção). Confira as variáveis DB_* do Preview.` };
}

async function lerMarca(pool) {
  try {
    const [rows] = await pool.query(`SELECT valor FROM ${TABELA} WHERE chave = 'banco' LIMIT 1`);
    return rows[0] ? String(rows[0].valor) : null;
  } catch (err) {
    if (err && (err.code === 'ER_NO_SUCH_TABLE' || err.errno === 1146)) return null;   // tabela não existe = banco sem marca
    throw err;
  }
}

// Middleware para /api: roda ANTES de qualquer rota (inclusive dos limites de tentativa, que gravam no banco).
function travaDeAmbiente({ obterPool = () => require('./db').pool, env = process.env } = {}) {
  let liberado = false, recusa = null, ultimaTentativa = 0, avisado = false;
  return async function trava(req, res, next) {
    const ambiente = ambienteImplantacao(env);
    if (ambiente === 'local' || liberado) return next();
    const agora = Date.now();
    if (!recusa || agora - ultimaTentativa >= REVERIFICAR_MS) {
      ultimaTentativa = agora;
      try {
        const d = decidir(ambiente, await lerMarca(obterPool()));
        if (d.ok) { liberado = true; recusa = null; return next(); }
        recusa = d.motivo;
      } catch (err) {
        console.error('[trava de ambiente] não foi possível ler a marca do banco —', err.message);
        // Produção: o risco aqui é só usar o banco de testes; com o banco fora do ar as próprias rotas já falham,
        // então segue (sem liberar de vez: tenta ler a marca de novo no próximo pedido).
        if (ambiente === 'production') { ultimaTentativa = 0; recusa = null; return next(); }
        // Preview: sem confirmar que o banco é o de testes, nada passa (falha fechada).
        return res.status(503).json({ error: 'Banco de dados indisponível no momento.', ambiente });
      }
    }
    if (!avisado) { avisado = true; console.error('[trava de ambiente] API BLOQUEADA:', recusa); }
    res.status(503).json({ error: 'Este deploy está bloqueado pela trava de ambiente: o banco configurado não é o esperado para ele. Nenhum dado foi lido ou gravado.', ambiente });
  };
}

module.exports = { ambienteImplantacao, decidir, lerMarca, travaDeAmbiente, TABELA };
