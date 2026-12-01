// =====================================================================
// Travas de PRODUÇÃO (não precisa da API nem do banco).
// Cada caso roda em um processo Node separado com as variáveis de ambiente do cenário, porque os módulos
// leem process.env. "Produção" = NODE_ENV=production OU Vercel (VERCEL=1) — inclusive quando NODE_ENV é esquecido.
// =====================================================================
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const BACK = path.join(__dirname, '..');
// Ambiente limpo: nada herdado do terminal (evita que um .env ou variável local mude o resultado).
const BASE = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, JWT_SECRET: 'x'.repeat(40), DB_HOST: '127.0.0.1', DB_PORT: '1', DOTENV_CONFIG_QUIET: 'true' };
function rodar(codigo, env) {
  const r = spawnSync(process.execPath, ['-e', codigo], { cwd: BACK, env: { ...BASE, ...env }, encoding: 'utf8', timeout: 20000 });
  return { saida: (r.stdout || '').trim(), erro: (r.stderr || '').trim(), status: r.status };
}
const CENARIOS = { vercelSemNodeEnv: { VERCEL: '1' }, nodeEnvProducao: { NODE_ENV: 'production' }, local: {} };

describe('JWT_SECRET forte em produção', () => {
  const codigo = "try { require('./src/utils/jwt').getSecret(); console.log('aceito'); } catch (e) { console.log('recusado'); }";
  for (const [nome, env] of Object.entries({ vercelSemNodeEnv: CENARIOS.vercelSemNodeEnv, nodeEnvProducao: CENARIOS.nodeEnvProducao })) {
    it(`${nome}: chave com menos de 32 caracteres é recusada`, () => {
      assert.equal(rodar(codigo, { ...env, JWT_SECRET: 'curta-demais-123' }).saida.split('\n').pop(), 'recusado');
    });
    it(`${nome}: chave de exemplo é recusada e chave forte é aceita`, () => {
      assert.equal(rodar(codigo, { ...env, JWT_SECRET: 'troque-este-segredo-por-uma-chave-bem-longa-aleatoria' }).saida.split('\n').pop(), 'recusado');
      assert.equal(rodar(codigo, { ...env, JWT_SECRET: 'a8f3c9e1b7d24f6a90c3e5b1d7f2a4c6e8b0d2f4a6c8e0' }).saida.split('\n').pop(), 'aceito');
    });
  }
  it('local (desenvolvimento): chave curta só gera aviso, não bloqueia', () => {
    assert.equal(rodar(codigo, { JWT_SECRET: 'curta-demais-123' }).saida.split('\n').pop(), 'aceito');
  });
});

describe('RESEND_API_URL não desvia e-mails em produção', () => {
  const codigo = "console.log(require('./src/services/mailService').resendUrl());";
  const OFICIAL = 'https://api.resend.com/emails';
  it('Vercel sem NODE_ENV: ignora até endereço local', () => {
    assert.equal(rodar(codigo, { ...CENARIOS.vercelSemNodeEnv, RESEND_API_URL: 'http://127.0.0.1:3398/emails' }).saida, OFICIAL);
  });
  it('NODE_ENV=production: ignora endereço externo', () => {
    assert.equal(rodar(codigo, { ...CENARIOS.nodeEnvProducao, RESEND_API_URL: 'https://coletor-malicioso.example/emails' }).saida, OFICIAL);
  });
  it('local: endereço externo também é ignorado; só localhost vale (testes automatizados)', () => {
    assert.equal(rodar(codigo, { RESEND_API_URL: 'https://coletor-malicioso.example/emails' }).saida, OFICIAL);
    assert.equal(rodar(codigo, { RESEND_API_URL: 'http://127.0.0.1:3398/emails' }).saida, 'http://127.0.0.1:3398/emails');
    assert.equal(rodar(codigo, {}).saida, OFICIAL);
  });
});

describe('Contas de teste @conecttea.local bloqueadas em produção', () => {
  // O bloqueio acontece ANTES de consultar o banco: aqui o banco aponta para uma porta fechada de propósito.
  const codigo = `
    const app = require('./app');
    const srv = app.listen(0, async () => {
      const r = await fetch('http://127.0.0.1:' + srv.address().port + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'admin@conecttea.local', password: 'admin123' }) });
      console.log(r.status); srv.close(); process.exit(0);
    });`;
  it('Vercel sem NODE_ENV: login de conta de teste recusado (401) sem tocar no banco', () => {
    assert.equal(rodar(codigo, CENARIOS.vercelSemNodeEnv).saida.split('\n').pop(), '401');
  });
  it('NODE_ENV=production: login de conta de teste recusado (401)', () => {
    assert.equal(rodar(codigo, CENARIOS.nodeEnvProducao).saida.split('\n').pop(), '401');
  });
  it('local: a trava não se aplica (a conta segue para o banco, que aqui está fora do ar → 500)', () => {
    assert.notEqual(rodar(codigo, CENARIOS.local).saida.split('\n').pop(), '401');
  });
});

