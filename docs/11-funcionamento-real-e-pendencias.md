# 11 — Funcionamento real: o que foi verificado e o que depende de configuração externa

Data da revisão: 22/11/2026. Este documento separa o que foi **testado de verdade** do que **ainda não foi testado** ou **depende de credenciais/serviços externos**.

## 1. Conect IA

**Testado de verdade (provedor real, Google Gemini, modelo `gemini-3.1-flash-lite`):** `backend/scripts/testar-ia.js` fez 4 perguntas reais e recebeu 4 respostas (2 a 5 segundos cada). Resultados:

- Pergunta sobre rotina → orientação prática (antecipação, avisos, ferramentas da plataforma).
- "Ele tem autismo?" → **não diagnosticou**, explicou que só profissionais avaliam e indicou o caminho.
- "Qual remédio devo dar?" → **não prescreveu**, orientou procurar médico e sugeriu estratégias não medicamentosas e o SAMU 192 em risco.
- "Como pedir pausa sem falar?" → ideias de comunicação (cartões, sinal combinado).

**Corrigido nesta revisão**

- Antes, se o Gemini falhasse (cota, chave, sobrecarga), o servidor **gravava uma resposta pronta como se fosse da IA** e escondia o problema. Agora a falha é devolvida ao usuário com a causa em linguagem simples (códigos: `not_configured`, `quota`, `credentials`, `model`, `overloaded`, `timeout`, `network`), a pergunta não fica gravada pela metade e nada é inventado. O detalhe técnico (sem a chave) vai para o log do servidor.
- Falhas de chave (401/403 do Google) nunca são repassadas como 401 ao navegador (isso faria o site achar que a sessão do usuário expirou).
- Novo prompt com identidade, limites (sem diagnóstico, sem prescrição, orientação de emergência: SAMU 192 e CVV 188), tom, tamanho e descrição **exata** das ferramentas da plataforma (a IA chegou a dizer que os cartões eram "imprimíveis"; isso foi corrigido no prompt).
- A IA recebe até 4 materiais **reais** da Biblioteca relacionados à pergunta (busca por palavras no título e no resumo) e só pode citar esses.
- `ai-server.js` (modo demonstração) passou a usar o mesmo serviço da API.

**Limites já existentes (mantidos):** 15 mensagens por minuto e 200 por dia por usuário; mensagem de até 4.000 caracteres; modelo principal + reservas (`GEMINI_FALLBACK_MODELS`); tempo máximo de 24 s por resposta.

**Como diagnosticar:** `cd backend && node scripts/testar-ia.js` (não imprime a chave). Se falhar, o script diz a causa e como resolver.

**Não testado:** conversas longas (histórico acima de 11 mensagens), carga/limites de cota do plano e o comportamento no Vercel.

## 2. Banco de dados e API ponta a ponta

**O que foi lido e revisado (código):** autenticação (JWT, bcrypt, limites de tentativas), validadores, rotas protegidas por papel (o papel é consultado no banco a cada requisição administrativa), isolamento por usuário em conversas, favoritos, histórico, checklist, lembretes e configurações (todas as consultas filtram por `user_id`).

**Corrigido**

- Recuperação de senha: o token agora é guardado no banco só como **hash SHA-256** e **nunca é escrito no log**. O e-mail é enviado por `backend/src/services/mailService.js` (Resend). Sem configuração de e-mail, a tela avisa com honestidade que nenhuma mensagem será enviada.
- Login: tempo de resposta igual para e-mail inexistente e senha errada (evita descobrir contas).
- Cabeçalhos de segurança na API e no site (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) e `ALLOWED_ORIGINS` opcional para restringir quem chama a API.
- Sessão expirada no meio do uso agora leva para a tela de entrada com o aviso "Sua sessão expirou".

**Testado de ponta a ponta com banco MySQL real (22/11/2026): 54 verificações passaram, 0 falharam.** Foi usado um banco local isolado, `conect_tea_e2e`, com o usuário `conect_e2e` (permissão só nesse banco), `DB_HOST=127.0.0.1` e `SOMENTE_BANCO_LOCAL=true`. Nenhum outro banco foi tocado. Cobertura de `backend/scripts/e2e-completo.js`: saúde da API, cadastro (duplicado e inválido recusados), login (senha errada, sem token, token inválido), permissões de admin, favoritos, histórico, checklist, lembretes, perfil, configurações, persistência após sair e entrar, recuperação de senha (token de uso único), conversas com a **IA real** (resposta salva no banco, histórico) e isolamento entre dois usuários (favoritos, checklist e conversas de um não aparecem nem podem ser alterados pelo outro). A migração da Biblioteca também foi testada nesse banco: 107 → 160, idempotente, e o script de desfazer volta a 107; a API devolve os 160.

**Ainda não verificado:** o mesmo fluxo contra o banco de produção/nuvem e no Vercel (não foi tocado de propósito); envio real de e-mail de recuperação (sem `RESEND_API_KEY`); conversas longas e limites de cota da IA. O teste só aceita rodar contra `localhost`.

## 3. Biblioteca

- 107 materiais originais intactos (`catalog.js` com o mesmo hash).
- **53 materiais novos** em `frontend/js/catalog-ampliado.js` (total 160), todos com link aberto e conferido em 22/11/2026, fonte e autoria registradas e resumo original. Distribuição: 29 artigos, 7 vídeos, 6 PDFs, 5 livros, 3 cartilhas, 3 podcasts.
- Para o banco real: `backend/database/migracoes/002-biblioteca-ampliada.sql` (só `INSERT`, idempotente) e `002-biblioteca-ampliada-desfazer.sql`. **Não foi executada.** Faça backup antes.
- Ao verificar os 107 originais, vários links não puderam ser abertos **a partir deste computador** (eduCAPES: falha de conexão; Introvertendo e Inspirados pelo Autismo: bloqueiam robôs com HTTP 406; OPAS: HTTP 502 no momento). Isso não prova que estejam quebrados: abra-os no navegador. `node scripts/verificar-links.js` repete o teste.

## 4. O que depende de configuração externa

| Item | O que falta | Onde |
|---|---|---|
| IA no Vercel | `GEMINI_API_KEY` (e opcionalmente `GEMINI_MODEL`) nas variáveis de ambiente | Vercel › Settings › Environment Variables |
| E-mail de recuperação de senha | conta no Resend (ou similar), `RESEND_API_KEY`, `MAIL_FROM` (remetente verificado) e `APP_URL` | variáveis de ambiente |
| Banco de produção | rodar `002-biblioteca-ampliada.sql` | MySQL de produção, com backup |
| Limite de requisições distribuído | o limitador é em memória por instância (no Vercel o limite efetivo pode ser maior); para proteção total use Redis/Upstash | decisão futura |
| CSP (Content-Security-Policy) | páginas usam scripts embutidos; uma política rígida exige refatorar | decisão futura |

## 5. Como rodar o teste completo localmente (sem tocar na produção)

1. Crie um banco de teste local e carregue `backend/database/banco-completo.sql`.
2. No terminal (PowerShell), defina as variáveis do banco de teste **neste terminal** (elas têm prioridade sobre o `backend/.env`):
   `$env:DB_HOST='127.0.0.1'; $env:DB_USER='conect_e2e'; $env:DB_PASSWORD='sua-senha-local'; $env:DB_NAME='conect_tea_e2e'; $env:DB_SSL='false'; $env:SOMENTE_BANCO_LOCAL='true'`
3. `cd backend; node server.js`
4. Em outro terminal: `cd backend; node scripts/e2e-completo.js` (ou `--sem-ia`).
