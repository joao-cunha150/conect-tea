// Gera RASCUNHOS de docs/04-banco-de-dados.md (a partir de um banco MySQL de TESTE) e docs/05-api.md (a partir das rotas).
// Os arquivos de docs/ foram completados à mão (descrições, migrações 007–011): este script NÃO os sobrescreve.
// Ele grava 04-banco-de-dados.gerado.md e 05-api.gerado.md na pasta temporária (ou em --saida=PASTA) para comparar.
// Segurança: só lê o banco (information_schema e contagens) e exige DB_NAME e DB_PORT definidos de propósito,
// para nunca conectar por engano no banco padrão da máquina (porta 3306).
// Uso:  DB_HOST=127.0.0.1 DB_PORT=3407 DB_NAME=conect_tea node scripts/gerar-docs-tecnicos.js [--saida=PASTA]
const fs = require('fs'), path = require('path'), os = require('os');
const mysql = require('mysql2/promise');   // dependência da raiz do projeto
const SAIDA = (process.argv.find((a) => a.startsWith('--saida=')) || '').slice(8) || os.tmpdir();
if (!process.env.DB_NAME || !process.env.DB_PORT) {
  console.error('Defina DB_NAME e DB_PORT do banco de TESTE (ex.: DB_PORT=3407 DB_NAME=conect_tea). Nada foi feito.');
  process.exit(2);
}

(async () => {
  const db = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT), user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME });
  const [cols] = await db.query(`SELECT TABLE_NAME t, COLUMN_NAME c, COLUMN_TYPE ty, IS_NULLABLE n, COLUMN_KEY k, COLUMN_DEFAULT d, EXTRA e FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME, ORDINAL_POSITION`);
  const [fks] = await db.query(`SELECT k.TABLE_NAME t, k.COLUMN_NAME c, k.REFERENCED_TABLE_NAME rt, k.REFERENCED_COLUMN_NAME rc, r.DELETE_RULE del FROM information_schema.KEY_COLUMN_USAGE k JOIN information_schema.REFERENTIAL_CONSTRAINTS r ON r.CONSTRAINT_NAME = k.CONSTRAINT_NAME AND r.CONSTRAINT_SCHEMA = k.TABLE_SCHEMA WHERE k.TABLE_SCHEMA = DATABASE() AND k.REFERENCED_TABLE_NAME IS NOT NULL`);
  const [cnt] = await db.query(`SELECT (SELECT COUNT(*) FROM resources) r,(SELECT COUNT(*) FROM categories) c,(SELECT COUNT(*) FROM users) u`);
  const tables = [...new Set(cols.map((x) => x.t))];
  const desc = { users: 'Contas de usuário, com papel (user, professional, admin).', user_settings: 'Preferências de acessibilidade e notificações (1 por usuário).', categories: 'Temas da biblioteca.', resources: 'Materiais (artigo, vídeo, livro, PDF, cartilha, podcast).', favorites: 'Materiais favoritados (N:N usuário–recurso).', history: 'Materiais acessados por usuário.', conversations: 'Conversas do chat com a IA.', messages: 'Mensagens de cada conversa (usuário e assistente).', reminders: 'Lembretes e agenda do usuário.', checklist_items: 'Itens de checklist do usuário.', notification_reads: 'Notificações já marcadas como lidas por usuário.', user_plan_goals: 'Temas escolhidos no Meu plano (um por linha).', trusted_contacts: 'Pessoa de confiança do Modo crise, com o registro da autorização (1 por usuário).', crisis_alerts: 'Registro dos avisos do Modo crise: quando, resultado e hash do destinatário (sem o texto da mensagem).', user_profile: 'Primeiros passos: como a pessoa usa a plataforma e seus interesses (só para sugerir conteúdo).', user_access_prefs: 'Preferências de leitura: espaço entre linhas e letras, leitura simplificada.', user_activity: 'Atividades reais registradas pelo uso (ferramenta aberta, objetivos salvos, etapa concluída), base da Minha evolução.', user_milestones: 'Conquistas escritas pelo usuário e conquistas automáticas que ele ocultou.', feedback: 'Opiniões enviadas (privadas): tipo, recurso, página, nota, comentário e status.' };

  let md = `# 4. Banco de dados\n\nSGBD: **MySQL 8 / MariaDB 10.5+** (InnoDB, utf8mb4). Script de criação: \`backend/database/banco-completo.sql\` (nuvem: \`banco-completo-nuvem.sql\`). **${tables.length} tabelas**, ${cnt[0].c} temas, ${cnt[0].r} materiais e ${cnt[0].u} contas de teste.\n\n> Este arquivo é **gerado automaticamente** do banco real por \`scripts/gerar-docs-tecnicos.js\`.\n\n## 4.1 Diagrama entidade-relacionamento\n\n\`\`\`mermaid\nerDiagram\n`;
  const rel = { 'user_settings.user_id': '||--||', 'resources.author_id': '|o--o{' };
  for (const f of fks) {
    const key = `${f.t}.${f.c}`;
    const sym = rel[key] || '||--o{';
    md += `  ${f.rt} ${sym} ${f.t} : "${f.c}"\n`;
  }
  md += '```\n\n## 4.2 Relacionamentos (chaves estrangeiras)\n\n| Tabela | Coluna | Referencia | Ao excluir o pai |\n|---|---|---|---|\n';
  for (const f of fks) md += `| ${f.t} | ${f.c} | ${f.rt}.${f.rc} | ${f.del} |\n`;
  md += '\n## 4.3 Dicionário de dados\n';
  for (const t of tables) {
    md += `\n### ${t}\n${desc[t] || ''}\n\n| Coluna | Tipo | Nulo | Chave | Padrão |\n|---|---|---|---|---|\n`;
    for (const c of cols.filter((x) => x.t === t)) md += `| ${c.c} | ${c.ty} | ${c.n} | ${c.k || ''} | ${c.d === null ? '' : String(c.d).replace(/\|/g, '/')} ${c.e ? '(' + c.e + ')' : ''} |\n`;
  }
  md += `\n## 4.4 Decisões de projeto\n\n- **Senhas** nunca são guardadas em texto: apenas o hash **bcrypt** (\`users.password_hash\`).\n- **Exclusão em cascata**: ao apagar um usuário somem seus favoritos, histórico, conversas, mensagens, lembretes e checklist (privacidade/LGPD).\n- **Consultas parametrizadas** (placeholders nomeados do mysql2) em todos os acessos — previnem SQL Injection.\n- **\`resources.external_url\`** (600 caracteres) guarda o link da fonte original: o sistema indica materiais de terceiros sem copiá-los (direitos autorais).\n- **\`users.role\`** (ENUM) sustenta o controle de acesso por papel (RBAC).\n`;
  fs.writeFileSync(path.join(SAIDA, '04-banco-de-dados.gerado.md'), md);

  // ---------- API ----------
  const routesDir = path.join(__dirname, '../backend/src/routes');
  const app = fs.readFileSync(path.join(__dirname, '../backend/app.js'), 'utf8');
  const mounts = [...app.matchAll(/app\.use\('(\/api\/[\w-]+)',\s*(\w+)\)/g)].map((m) => ({ prefix: m[1], varName: m[2] }));
  const reqs = {}; for (const m of app.matchAll(/const (\w+) = require\('\.\/src\/routes\/(\w+)'\)/g)) reqs[m[1]] = m[2];
  const groups = { auth: 'Autenticação', users: 'Usuário (perfil e preferências)', resources: 'Biblioteca de recursos', categories: 'Temas', favorites: 'Favoritos', history: 'Histórico', chat: 'Chat com IA', tools: 'Ferramentas (lembretes e checklist)', admin: 'Administração', ai: 'IA (Gemini)' };
  let api = `# 5. API REST\n\nBase: \`/api\` (Express 4). Formato JSON. Autenticação por **JWT** no cabeçalho \`Authorization: Bearer <token>\`.\n\n> Gerado automaticamente das rotas por \`scripts/gerar-docs-tecnicos.js\`. Legenda de acesso: **Público**, **Login** (qualquer usuário autenticado), **Papel** (exige perfil).\n\n`;
  let total = 0;
  for (const m of mounts) {
    const file = reqs[m.varName]; if (!file) continue;
    const src = fs.readFileSync(path.join(routesDir, file + '.js'), 'utf8');
    const globalAuth = /router\.use\((requireAuth)(?:,\s*requireRole\(([^)]*)\))?\)/.exec(src);
    const rows = [];
    for (const r of src.matchAll(/router\.(get|post|put|delete)\('([^']*)',([^;]*)\);/g)) {
      const line = r[3]; let acesso = 'Público';
      const role = /requireRole\(([^)]*)\)/.exec(line) || (globalAuth && globalAuth[2] ? [null, globalAuth[2]] : null);
      if (role) acesso = `Papel: ${role[1].replace(/'/g, '')}`;
      else if (/requireAuth/.test(line) || globalAuth) acesso = 'Login';
      else if (/optionalAuth/.test(line)) acesso = 'Público (usa login se houver)';
      rows.push(`| ${r[1].toUpperCase()} | \`${m.prefix}${r[2] === '/' ? '' : r[2]}\` | ${acesso} |`); total++;
    }
    if (!rows.length) continue;
    api += `## ${groups[m.prefix.split('/').pop()] || m.prefix}\n\n| Método | Endpoint | Acesso |\n|---|---|---|\n${rows.join('\n')}\n\n`;
  }
  api += `## Infraestrutura\n\n| Método | Endpoint | Acesso |\n|---|---|---|\n| GET | \`/api/health\` | Público |\n\n**Total: ${total + 1} endpoints.**\n\n## Padrões\n\n- Sucesso: 200/201 (204 sem corpo). Erros: \`{ "error": "mensagem em português" }\` com 400, 401, 403, 404, 409, 413, 429, 500, 503.\n- Rota inexistente: 404 em JSON. Limite de 30 mensagens/min por IP na IA. Corpo JSON limitado a 2 MB.\n- As rotas principais (autenticação, recursos, favoritos, histórico, chat, ferramentas, preferências e administração) são exercitadas pelos 41 testes automatizados (\`backend/tests/api.test.js\`). Recuperação de senha e algumas ações de administração ainda não têm teste (veja docs/07-testes.md).\n`;
  fs.writeFileSync(path.join(SAIDA, '05-api.gerado.md'), api);
  console.log('rascunhos gravados em', SAIDA, '(compare com docs/04 e docs/05):', tables.length, 'tabelas,', fks.length, 'FKs,', total + 1, 'endpoints');
  await db.end();
})();
