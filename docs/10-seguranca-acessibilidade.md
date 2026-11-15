# 10. Segurança, privacidade e acessibilidade

## 10.1 Segurança — o que existe
| Ameaça | Mitigação | Onde |
|---|---|---|
| Vazamento de senha | apenas hash bcrypt; hash nunca sai da API | `authController.js`, teste dedicado |
| Acesso indevido | JWT com expiração; middleware em todas as rotas privadas | `middlewares/auth.js` |
| Escalada de privilégio | RBAC por papel; 403 nas rotas de profissional/admin | testes de permissão |
| SQL Injection | consultas parametrizadas | `models/*.js` |
| Acesso a dados de outro usuário | filtros por `user_id` + 404 | testes de isolamento |
| Abuso da IA | 30 req/min por IP; 4000 caracteres; corpo ≤ 2 MB | `aiRoutes.js` |
| Vazamento de chaves | chaves só no servidor (`.env`/Vercel); `.gitignore` bloqueia o `.env` | `.gitignore`, `.env.example` |
| Dados em cache do navegador | service worker não guarda `/api` | `frontend/sw.js` |

## 10.2 Segurança — limitações assumidas
- Token JWT guardado em `localStorage` (padrão em SPAs sem cookie HttpOnly); recomenda-se migrar para cookie HttpOnly.
- Sem limite de tentativas de login (rate limit) nem verificação de e-mail.
- Contas de teste com senha conhecida devem ser removidas/trocadas em ambiente público.
- Recuperação de senha sem envio de e-mail.

## 10.3 Privacidade / LGPD
Coleta mínima (nome, e-mail, preferências, conversas). Exclusão de conta remove dados em cascata (admin). **Falta:** política de privacidade, termo de uso e exportação/exclusão pelo próprio usuário (backlog C72).

## 10.4 Acessibilidade e conforto sensorial
| Recurso | Situação |
|---|---|
| Tema claro e escuro | ✅ |
| Fonte em 3 tamanhos | ✅ |
| Reduzir movimento (respeita `prefers-reduced-motion`) | ✅ |
| Interface de baixo estímulo (modo crise) | ✅ |
| Estrutura previsível (mesmo padrão de card, mesma ordem de informação) | ✅ |
| Layout responsivo sem rolagem lateral (360–1920 px) | ✅ verificado |
| Foco visível e navegação por teclado | 🟡 estilos aplicados; auditoria completa pendente |
| Auditoria WCAG 2.1 AA (contraste, leitores de tela) | 📋 backlog |

## 10.5 Conteúdo e ética
A IA é instruída a **não diagnosticar, não prescrever e não inventar fontes**, e orienta buscar profissional em casos clínicos/jurídicos. Todos os materiais exibem aviso de conteúdo educativo e levam à **fonte original**.
