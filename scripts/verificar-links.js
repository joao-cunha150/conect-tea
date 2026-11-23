// Testa todos os links online do catálogo e mostra os que falharam.
// Uso (na pasta raiz do projeto):  node scripts/verificar-links.js
// Requer Node 18+ (fetch nativo). Alguns sites bloqueiam robôs (403/405):
// nesses casos abra o link manualmente no navegador para conferir.
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync(__dirname + '/../frontend/js/catalog.js', 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(code + require('fs').readFileSync(__dirname + '/../frontend/js/catalog-ampliado.js', 'utf8') + require('fs').readFileSync(__dirname + '/../frontend/js/catalog-ampliado-2.js', 'utf8') + ';this.R=CATALOG_RESOURCES;', ctx);
const items = ctx.R.filter(r => /^https?:/.test(r.url));
const unique = [...new Map(items.map(r => [r.url, r])).values()];
(async () => {
  let bad = 0;
  for (const r of unique) {
    try {
      let res = await fetch(r.url, { method: 'HEAD', redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
      if (res.status === 405 || res.status === 403) res = await fetch(r.url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
      const ok = res.status < 400;
      if (!ok) bad++;
      console.log(`${ok ? 'OK  ' : 'FALHA'} ${res.status}  [${r.id}] ${r.title.slice(0, 50)}\n      ${r.url}`);
    } catch (e) { bad++; console.log(`FALHA ---  [${r.id}] ${r.title.slice(0, 50)}\n      ${r.url} (${e.message})`); }
  }
  console.log(`\n${unique.length} links testados, ${bad} com problema.`);
})();
