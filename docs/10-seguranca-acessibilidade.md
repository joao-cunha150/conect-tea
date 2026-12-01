# 10. Segurança, privacidade e acessibilidade

## 10.1 Segurança — o que existe
| Ameaça | Mitigação | Onde |
|---|---|---|
| Vazamento de senha | apenas hash bcrypt; hash nunca sai da API | `authController.js`, teste dedicado |
| Senha fraca | mínimo de 8 caracteres, letras e números, recusa de senhas comuns (mesma regra no servidor e nas telas) | `utils/validators.js`, `frontend/js/utils.js` |
| Acesso indevido | JWT com expiração; middleware em todas as rotas privadas; conta excluída perde o acesso na hora | `middlewares/auth.js` |
| Sessão roubada | trocar ou redefinir a senha encerra todas as sessões antigas (`users.session_version`, migração 007) | `middlewares/auth.js`, `tests/seguranca.test.js` |
| Escalada de privilégio | RBAC por papel lido do banco a cada requisição; profissional só edita os próprios materiais; rascunhos só para admin/autor | `resourceController.js`, testes de permissão |
| Força bruta / abuso | limite de tentativas em login, cadastro, recuperação, troca de senha, IA, Modo crise e opiniões; no Vercel a contagem é compartilhada no banco (tabela `rate_limits`, só hash das chaves) | `middlewares/rateLimit.js` |
| Recuperação de senha | link por e-mail (Resend), válido por 30 min e de uso único; no banco só o hash do token; o link nunca aparece na tela de um servidor publicado | `authController.js`, `mailService.js` |
| SQL Injection | consultas parametrizadas | `models/*.js` |
| XSS | textos escapados antes de ir para a tela; foto de perfil só aceita imagem base64 ou https; CSP `script-src 'self'` (nenhum script inline) | `frontend/js/utils.js`, `vercel.json`, `config/security.js` |
| Chamadas de outros sites | CORS só para o próprio domínio em produção (`ALLOWED_ORIGINS` opcional) | `config/security.js` |
| Acesso a dados de outro usuário | filtros por `user_id` + 404 | testes de isolamento |
| Abuso da IA | login obrigatório; 15 mensagens/min e 200/dia por usuário; 4000 caracteres; histórico vindo do navegador não pode trazer respostas "da IA" | `aiRoutes.js`, `aiService.js` |
| Vazamento de chaves | chaves só no servidor (`.env`/Vercel); `.gitignore` bloqueia `.env`, certificados, credenciais e dumps do banco | `.gitignore`, `.env.example` |
| Conexão com o banco | SSL com verificação do certificado do servidor (no Aiven, com a CA do provedor em `DB_SSL_CA`) | `config/db.js` |
| Dados em cache do navegador | service worker não guarda `/api` nem respostas de erro | `frontend/sw.js` |

## 10.2 Segurança — limitações assumidas
- Token JWT guardado em `localStorage` (padrão em SPAs sem cookie HttpOnly); a CSP rígida reduz o risco de XSS, mas migrar para cookie HttpOnly continua recomendado.
- Sem verificação de e-mail no cadastro.
- O envio de e-mails (recuperação de senha e aviso do Modo crise) depende de configurar o Resend; sem ele, a tela avisa que nada foi enviado.
- As contas de teste (`@conecttea.local`, senhas públicas) existem só no instalador local `banco-completo.sql` e são recusadas quando `NODE_ENV=production`; em servidor público use `banco-completo-nuvem.sql`.
- Exclusão de conta pelo administrador é definitiva (sem lixeira).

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
