# 2. Requisitos

Prioridade: **A** alta · **M** média · **B** baixa. Situação: ✅ implementado e testado · 🟡 parcial · 📋 backlog.

## 2.1 Requisitos funcionais (rastreabilidade)

| ID | Requisito | Prio. | Tela | Endpoint(s) | Teste automatizado | Situação |
|---|---|---|---|---|---|---|
| RF01 | Cadastrar usuário com validação | A | cadastro.html | POST /auth/register | Autenticação (4 casos) | ✅ |
| RF02 | Autenticar (login/logout) com JWT | A | entrar.html | POST /auth/login, GET /auth/me | Autenticação (5 casos) | ✅ |
| RF03 | Recuperar senha | M | recuperar-senha.html | POST /auth/forgot-password, /reset-password | `seguranca.test.js` (Recuperação de senha) | 🟡 envio implementado (Resend); nunca testado com o provedor real |
| RF04 | Listar a biblioteca com tema, formato e tempo | A | biblioteca.html | GET /resources, /categories | Biblioteca (3 casos) | ✅ |
| RF05 | Buscar e filtrar (tema, formato, público, duração, ordem) | A | biblioteca.html, explorar.html | GET /resources?categoria&tipo&search | Biblioteca (filtros/busca) | ✅ |
| RF06 | Ver material com vídeo embutido e link da fonte | A | artigo.html | GET /resources/:id | Biblioteca (detalhe, 404, views) | ✅ |
| RF07 | Favoritar materiais | A | favoritos.html | POST /resources/:id/favorite, GET /favorites | Favoritos (3 casos) | ✅ |
| RF08 | Registrar e exibir histórico | M | historico.html | GET /history | Favoritos e histórico | ✅ |
| RF09 | Conversar com IA e manter conversas | A | chat.html | /chat/conversations/*, /ai/* | Chat (6 casos) | ✅ |
| RF10 | Ferramentas: respiração, modo crise, checklist, lembretes | M | configuracoes-ferramentas.html | /tools/* | Ferramentas (3 casos) | ✅ |
| RF11 | Editar perfil e preferências de acessibilidade | M | configuracoes-perfil.html | /users/* | Perfil e preferências (3 casos) | ✅ |
| RF12 | Gerir conteúdo (criar/editar; só admin exclui) | A | biblioteca.html (modal) | POST/PUT/DELETE /resources | Perfis de acesso (4 casos) | ✅ |
| RF13 | Administrar usuários e ver estatísticas | M | admin.html | /admin/* | Perfis de acesso (2 casos) | ✅ |
| RF14 | Recomendar materiais e montar plano pessoal | M | explorar.html, meu-plano.html | (cliente) | — (verificado manualmente) | ✅ |
| RF15 | Login social (Google) | B | — | — | — | 📋 |
| RF16 | Mundo TEA: desafios e histórias interativas, pontos calculados no servidor e medalhas | M | mundo-tea.html | /mundo/* | `mundo.test.js`, fluxos | ✅ (branch) |
| RF17 | Minha Rotina: rotinas visuais com sequência, conclusão e progresso | M | minha-rotina.html | /rotinas/* | `rotina.test.js`, fluxos | ✅ (branch) |
| RF18 | Comunicador visual (CAA): cartões com símbolos, voz, frases salvas e cartões próprios | M | comunicador.html | /comunicador/* | `conteudos.test.js` | ✅ (branch) |
| RF19 | Central de Conhecimento, Situações do cotidiano e Famílias e Educadores, com favorito, histórico e lido | M | conhecimento.html, situacoes.html, familias-educadores.html | /conteudos/* | `conteudos.test.js` | ✅ (branch) |
| RF20 | Exportar os próprios dados e excluir a própria conta | A | configuracoes-perfil.html | GET /users/me/export, DELETE /users/me | `conta.test.js`, fluxos | ✅ |
| RF21 | Avaliar respostas da IA (👍/👎) e citar materiais reais | M | chat.html | /chat/*, /admin/ai-ratings | `v2.test.js`, fluxos | ✅ |

> **Atualização 06/12/2026:** RF16 a RF21 acrescentados a partir do código e dos testes. "(branch)" = só na `feature/mundo-tea`, ainda não publicada. Inventário completo em [24](24-inventario-e-tecnologias.md).

## 2.2 Requisitos não funcionais

| ID | Requisito | Como é atendido | Verificação |
|---|---|---|---|
| RNF01 | **Segurança de credenciais** | bcrypt (custo 10); JWT com expiração; nenhum hash na resposta | teste "não pode vazar o hash" |
| RNF02 | **Controle de acesso** | RBAC (user / professional / admin) por middleware | 6 testes de 401/403 |
| RNF03 | **Proteção contra injeção SQL** | consultas parametrizadas | revisão de `models/*.js` |
| RNF04 | **Privacidade entre usuários** | filtros por `user_id`; exclusão em cascata | testes de isolamento |
| RNF05 | **Acessibilidade e conforto sensorial** | tema claro/escuro, 3 tamanhos de fonte, redução de movimento, foco visível, sem animações bruscas | manual (`docs/07-testes.md`); auditoria WCAG no backlog |
| RNF06 | **Responsividade** | grid/container queries; sem rolagem horizontal | script `docs/evidencias/verificar-responsividade.py` (360, 768 e 1920 px; 10 telas) |
| RNF07 | **Manutenibilidade** | catálogo único (`catalog.js`) → gera o SQL; gerador de documentação | `npm run db:gerar` |
| RNF08 | **Portabilidade** | roda local (Live Server/Node) e na nuvem (Vercel) | `docs/13-deploy-vercel.md` |
| RNF09 | **Desempenho** | consultas indexadas; limite de 30 req/min na IA; função serverless com timeout de 30 s | testes rodam em ~1 s |
| RNF10 | **Direitos autorais** | links para a fonte original; nenhum conteúdo de terceiros copiado | catálogo (`external_url`) |
| RNF11 | **Segurança da IA** | instrução de sistema (sem diagnóstico, sem inventar fontes), limite de tamanho e de taxa, chave só no servidor | `services/aiService.js` |
