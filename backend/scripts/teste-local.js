#!/usr/bin/env node
// ============================================================
// Teste local completo no navegador: site + API real + MySQL de teste + Conect IA (Gemini)
//
//   cd backend
//   node scripts/teste-local.js
//
// Depois abra o endereço que o script mostrar (http://localhost:5600/usar-api-real), crie uma conta e converse com a IA.
//
// Segurança:
//  • usa SOMENTE o banco local de teste (padrão: conect_tea_e2e com o usuário conect_e2e); recusa qualquer host que não seja local;
//  • as variáveis DB_* deste script têm prioridade sobre o backend/.env (que aponta para a nuvem) — o .env não é alterado nem lido aqui;
//  • a chave do Gemini (GEMINI_API_KEY) e o JWT_SECRET são lidos pelo próprio servidor a partir do backend/.env e nunca são exibidos;
//  • o site é servido em outra porta (5600) e só aceita conexões locais.
// Defina TESTE_DB_PASSWORD (senha do usuário do banco de teste) antes de rodar. Para outro banco local: TESTE_DB_NAME, TESTE_DB_USER, TESTE_DB_HOST.
// ============================================================
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const DB = {
  host: process.env.TESTE_DB_HOST || '127.0.0.1',
  port: process.env.TESTE_DB_PORT || '3306',
  user: process.env.TESTE_DB_USER || 'conect_e2e',
  password: process.env.TESTE_DB_PASSWORD || '',
  name: process.env.TESTE_DB_NAME || 'conect_tea_e2e',
};
if (!DB.password) { console.error('Defina TESTE_DB_PASSWORD (senha do usuário do banco de teste) e rode de novo. Exemplo (PowerShell): $env:TESTE_DB_PASSWORD="sua-senha-local"; node scripts/teste-local.js'); process.exit(2); } // TESTE_DB_PASSWORD é obrigatório: nenhuma senha fica gravada no código
const API_PORT = process.env.TESTE_API_PORT || '3333';
const WEB_PORT = Number(process.env.TESTE_WEB_PORT || 5600);

if (!/^(localhost|127\.0\.0\.1|::1)$/.test(DB.host)) { console.error('Recusado: o banco de teste precisa ser local (host ' + DB.host + ').'); process.exit(2); }
if (/^conect_tea$/i.test(DB.name)) { console.error('Recusado: este script nunca usa o banco "conect_tea".'); process.exit(2); }

const ROOT = path.resolve(__dirname, '..', '..', 'frontend');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.jpg': 'image/jpeg' };

// ---- API (processo filho com o banco de teste) ----
const api = spawn(process.execPath, ['server.js'], {
  cwd: path.resolve(__dirname, '..'),
  env: { ...process.env, DB_HOST: DB.host, DB_PORT: DB.port, DB_USER: DB.user, DB_PASSWORD: DB.password, DB_NAME: DB.name, DB_SSL: 'false', SOMENTE_BANCO_LOCAL: 'true', PORT: API_PORT, NODE_ENV: 'development' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const tag = (s) => String(s).split('\n').filter(Boolean).map((l) => '  [API] ' + l).join('\n');
api.stdout.on('data', (d) => console.log(tag(d)));
api.stderr.on('data', (d) => console.error(tag(d)));
api.on('exit', (c) => { console.log('API encerrada (código ' + c + ').'); process.exit(c || 0); });

// ---- site estático + página que liga o modo "API real" ----
const R = path.resolve(ROOT);
const web = http.createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/usar-api-real') {
    s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    return s.end('<!doctype html><meta charset="utf-8"><title>Modo API real</title><script>try{localStorage.setItem("conectTea:mode","api");localStorage.removeItem("conectTea:token");localStorage.removeItem("conectTea:user")}catch(e){}location.replace("/entrar.html")</script>');
  }
  if (p === '/usar-demonstracao') {
    s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    return s.end('<!doctype html><meta charset="utf-8"><title>Modo demonstração</title><script>try{localStorage.setItem("conectTea:mode","demo")}catch(e){}location.replace("/entrar.html")</script>');
  }
  if (p === '/') p = '/index.html';
  const f = path.resolve(R, '.' + p);
  if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end('Não encontrado'); }
  s.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(s);
});
web.listen(WEB_PORT, '127.0.0.1', () => {
  console.log('\n============================================================');
  console.log(' Teste local do Conect TEA (banco de teste: ' + DB.name + ')');
  console.log('------------------------------------------------------------');
  console.log(' 1. Abra:  http://localhost:' + WEB_PORT + '/usar-api-real');
  console.log('    (liga o modo API real e leva para a tela de entrada)');
  console.log(' 2. Clique em "Criar conta", cadastre-se e entre.');
  console.log(' 3. Abra "Conect IA" no menu e converse. A resposta vem do Gemini.');
  console.log(' Status da IA (sem expor a chave):  http://localhost:' + API_PORT + '/api/ai/health');
  console.log(' Para parar: Ctrl+C neste terminal.');
  console.log('============================================================\n');
});
web.on('error', (e) => { console.error('Não foi possível abrir o site na porta ' + WEB_PORT + ': ' + e.message); api.kill(); process.exit(1); });

const stop = () => { try { api.kill(); } catch (_) { /* já encerrada */ } web.close(); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
