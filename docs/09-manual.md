# 9. Manual de instalação, execução e entrega

## 9.1 Pré-requisitos
Node.js **22.x** (a versão fixada no `package.json` e usada no Vercel), MySQL 8 (ou MariaDB 10.5+), navegador atual, VS Code (opcional, para o Live Server). Chave da API do Google Gemini (opcional — sem ela o chat usa respostas de apoio prontas).

## 9.2 Opção A — Modo demonstração (sem banco)
Abra `frontend/index.html` com o **Live Server**. Entre com `demo@conecttea.local` / `123456`. Dados ficam no navegador.

## 9.3 Opção B — Completo com MySQL (recomendado para avaliação)
```bash
# 1. Criar o banco (27 tabelas + 393 materiais em 15 temas + contas de teste LOCAIS)
mysql -u root -p < backend/database/banco-completo.sql

# 2. Configurar
copy backend\.env.example backend\.env      # Windows  (Linux/Mac: cp backend/.env.example backend/.env)
#   preencha DB_USER, DB_PASSWORD, JWT_SECRET e (opcional) GEMINI_API_KEY

# 3. Rodar
npm install                   # na RAIZ do projeto (as dependências ficam só lá)
npm start                     # abre http://localhost:3333  (site + API)

# 4. Testar
npm test                      # 217 testes em 12 arquivos (com a API rodando; veja o README para a IA simulada)
```
Contas de teste: `admin@conecttea.local` / `admin123` · `demo@conecttea.local` / `123456` · `profissional@conecttea.local` / `123456`.

## 9.4 Opção C — Publicado na internet
Veja [`13-deploy-vercel.md`](13-deploy-vercel.md): banco em nuvem (Aiven/TiDB) → GitHub → Vercel, com as variáveis de ambiente.

## 9.5 Atualizar o conteúdo
Edite `frontend/js/catalog.js` e rode `cd backend && npm run db:gerar` para regenerar os SQLs. Em um banco já em uso, administradores e profissionais também podem criar/editar materiais pela interface.

## 9.6 Repositório (acesso do professor)
> **Atualização 06/12/2026:** o repositório já existe no GitHub (`joao-cunha150/conect-tea`); os comandos abaixo são o registro da configuração inicial.

```bash
git remote add origin https://github.com/joao-cunha150/conect-tea.git
git push -u origin main
```
No GitHub: **Settings → Collaborators → Add people** e convide o professor (ou torne o repositório público). Inclua o link do repositório e do site publicado na entrega.

## 9.7 Problemas comuns
| Sintoma | Causa provável | Solução |
|---|---|---|
| Login 500 | `DB_*` ou `JWT_SECRET` ausentes | conferir `.env` / variáveis do Vercel |
| "IA não configurada" | falta `GEMINI_API_KEY` | preencher a chave (o chat segue com respostas de apoio) |
| Biblioteca antiga | cache | Ctrl+F5 |
| Porta 3333 ocupada | outro processo | mudar `PORT` no `.env` |
