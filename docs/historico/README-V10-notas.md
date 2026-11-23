# Conect TEA — V10 (o que mudou)

## Como rodar
1. `backend/.env` → preencha `GEMINI_API_KEY=` (não compartilhe esse arquivo).
2. `cd backend && npm install && npm run ai`
3. Abra `frontend/index.html` com Live Server. Login demo: `demo@conecttea.local` / `123456`.
4. Se a Biblioteca parecer antiga, aperte Ctrl+F5 (ou use `resetConectTeaDemo()` no console).

## Onde mexer no conteúdo
Tudo da Biblioteca está em **`frontend/js/catalog.js`** (107 materiais, 9 temas).
- Link online: `url: 'https://...'`
- Arquivo seu: coloque o PDF em `frontend/assets/materiais/` e use `url: 'assets/materiais/guia.pdf'`
- Depois de editar, aumente `DEMO_VERSION` em `js/api.js` para recarregar os dados.
- Testar links: `node scripts/verificar-links.js`

## Arquivos novos/alterados
- `css/conect-v10.css` (visual novo; Configurações e login não foram mexidos)
- `js/catalog.js`, `js/resource-card.js`, `js/pages/{painel,explorar,biblioteca,artigo,chat}.js`
- `painel.html`, `explorar.html`, `biblioteca.html`, `artigo.html`, `chat.html`

## Banco de dados e deploy
Veja **docs/13-deploy-vercel.md** (passo a passo completo). Resumo:
- SQL pronto: `backend/database/banco-completo.sql` (local) e `banco-completo-nuvem.sql` (Aiven/TiDB). Cria 10 tabelas, 9 temas, 107 materiais e 3 contas de teste.
- Para regenerar o SQL depois de editar `js/catalog.js`: `cd backend && node database/gerar-banco-completo.js`
- Local com Live Server = modo demonstração; no Vercel o site usa a API e o MySQL automaticamente.
