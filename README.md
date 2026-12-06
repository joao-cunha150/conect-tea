# Conect TEA

Plataforma web de **informação e apoio sobre o Transtorno do Espectro Autista (TEA)**, pensada para pessoas autistas, famílias, professores e profissionais. Reúne uma biblioteca de materiais de fontes confiáveis, uma assistente de conversa com IA, ferramentas para o dia a dia e recursos de acessibilidade, em uma interface responsiva e acolhedora.

> Projeto de Trabalho de Conclusão de Curso. O Conect TEA é uma ferramenta de **informação e apoio**: não faz diagnóstico, não prescreve tratamentos e não substitui profissionais de saúde.

![Início](docs/screenshots/atual/02-painel.jpg)

## Objetivo

Tornar o acesso à informação sobre o TEA mais simples, confiável e acessível, com foco em **inclusão, comunicação, organização, autonomia e acolhimento**. Todo material indica a fonte original, e a interface respeita as diferentes necessidades sensoriais e de leitura.

## Principais funcionalidades

- **Biblioteca com 393 materiais** em 15 assuntos (artigos, vídeos, livros, podcasts, cartilhas e PDFs de universidades, órgãos públicos, organizações e vozes autistas), com busca por palavras relacionadas e filtros por assunto, formato, duração, público, faixa etária, etapa de ensino, acesso gratuito, origem e idioma. Favoritos, histórico e "Sugestões para você".
- **Conect IA (Google Gemini):** chat com conversas salvas na conta, que considera o que já foi dito, indica materiais reais da Biblioteca (com links para os materiais citados) e informa com clareza quando a IA está indisponível. Cada resposta pode ser avaliada com 👍/👎 (sem guardar o texto da conversa). Não diagnostica nem prescreve.
- **Central de ferramentas:** respiração guiada animada, modo foco, cronômetro, checklist, agenda e lembretes, "Agora e depois", cartões de comunicação, "O que estou precisando", "Como estou", mapa do momento, preparador de mudanças, ambiente ideal, kit de apoio e **simulador de situações sociais** (18 cenários).
- **Modo crise:** passos de baixo estímulo, contato de apoio e **aviso por e-mail** a uma pessoa de confiança (com autorização, confirmação e limites de envio).
- **Meu plano, Minha evolução e Primeiros passos:** objetivos pessoais, registro do caminho percorrido (sem pontos nem comparação) e boas-vindas personalizada e opcional.
- **Notificações do dia**, **Opinião** (feedback privado, com visão administrativa) e **Central de ajuda** com busca.
- **Acessibilidade:** tema claro/escuro, conforto sensorial (Padrão, Calmo, Mínimo), tamanho do texto, redução de movimento (inclui o pedido do sistema operacional), alto contraste, espaçamento entre linhas e letras e leitura simplificada.
- **Contas e perfis** (usuário, profissional, administrador). Profissionais e administração cadastram materiais em **Minhas publicações** (com rascunhos e os filtros da Biblioteca); o painel administrativo gerencia usuários, temas, opiniões e o resumo das avaliações da Conect IA.
- **Privacidade:** Política de Privacidade e Termos de Uso, exportação dos próprios dados (JSON) e exclusão da própria conta.
- **Modo demonstração:** o frontend funciona sem banco, com dados no navegador.
- **Na branch `feature/mundo-tea` (ainda não publicada):** Mundo TEA (desafios e histórias interativas), Minha Rotina (rotina visual), Comunicador visual (CAA), Central de Conhecimento, Situações do cotidiano, Famílias e Educadores e a identidade visual "Acolhida". Detalhes em [`docs/24-inventario-e-tecnologias.md`](docs/24-inventario-e-tecnologias.md).

| Biblioteca | Conect IA | Respiração guiada |
|---|---|---|
| ![](docs/screenshots/atual/03-biblioteca.jpg) | ![](docs/screenshots/atual/12-conect-ia-chat.jpg) | ![](docs/screenshots/atual/05-respiracao-guiada.jpg) |

| Minha evolução | Preferências e acessibilidade | Identidade visual |
|---|---|---|
| ![](docs/screenshots/atual/08-minha-evolucao.jpg) | ![](docs/screenshots/atual/11-preferencias-e-acessibilidade.jpg) | ![](docs/screenshots/atual/10-identidade-visual.jpg) |

Mais imagens em [`docs/screenshots/atual/`](docs/screenshots/atual/).

## Tecnologias

- **Frontend:** HTML, CSS e JavaScript puros (sem framework e sem etapa de build).
- **Backend:** Node.js 22.x com Express 4, `mysql2`, JWT (`jsonwebtoken`), `bcryptjs`.
- **Banco de dados:** MySQL 8 / MariaDB 10.5+ / TiDB.
- **Serviços externos:** Google Gemini (IA) e Resend (e-mails), ambos opcionais.
- **Publicação:** Vercel (site estático + função serverless da API) e GitHub Actions (testes).

## Estrutura de pastas

```
conect-tea/
├── frontend/            site estático (HTML, CSS e JS puros)
│   ├── *.html           páginas
│   ├── css/  js/  js/pages/  js/inline/   estilos, scripts compartilhados e de cada página (nenhum script inline: CSP rígida)
│   ├── assets/          marca (SVG/PNG) e materiais/ (espaço para PDFs próprios)
│   └── fonts/           fontes locais
├── backend/
│   ├── app.js  server.js  ai-server.js
│   ├── src/             config · controllers · middlewares · models · routes · services · utils
│   ├── database/        schema.sql, instalador, criar-admin.js e migracoes/  (veja database/README.md)
│   ├── scripts/         verificadores no navegador, teste ponta a ponta, teste da IA e prévia local
│   └── tests/           testes automatizados da API (node:test) e support/ (Gemini simulado)
├── api/                 ponto de entrada da API no Vercel
├── scripts/             geradores (Biblioteca, marca, documentação) e verificador de links
├── docs/                documentação técnica (índice em docs/README.md)
├── .github/workflows/   testes automáticos (CI)
├── vercel.json  package.json  package-lock.json  .vercelignore  .gitignore
```

## Requisitos

- Node.js **22.x** e npm — a mesma versão fixada no `package.json` (`engines`) e usada no Vercel. Os verificadores no navegador, em `backend/scripts/`, também pedem o Google Chrome ou o Edge.
- MySQL 8 (ou MariaDB 10.5+ / TiDB). Só é necessário para a API real; o modo demonstração dispensa banco.
- Opcional: chave do Google Gemini e conta no Resend.

## Instalação e execução

### 1. Dependências (na RAIZ do projeto)
```bash
npm install
```
As dependências ficam **só** no `package.json` da raiz (o mesmo que o Vercel usa). A pasta `backend/` encontra a `node_modules` da raiz sozinha; o `backend/package.json` guarda apenas atalhos de comandos (`cd backend && npm start` continua funcionando).

### 2. Banco de dados (local)
```bash
# cria o banco "conect_tea" com as 27 tabelas, os 393 materiais (com metadados) e 3 contas de TESTE
mysql -u root -p < backend/database/banco-completo.sql
```
Se você já tem um banco de uma versão anterior, **faça backup** e use as migrações em ordem — **007, 008, 009, 010 e 011** para bancos anteriores à versão 2.0; veja [`backend/database/README.md`](backend/database/README.md).

### 3. Variáveis de ambiente
```bash
cp backend/.env.example backend/.env     # no Windows: copy backend\.env.example backend\.env
```
Edite `backend/.env` e preencha ao menos `DB_*` e `JWT_SECRET`. Cada variável está explicada no próprio `.env.example`. A API sempre lê `backend/.env`, de qualquer pasta em que for iniciada. **Nunca envie o `.env` para o GitHub.**

| Variável | Para quê | Obrigatória |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexão com o MySQL | Sim |
| `JWT_SECRET` | Assinatura dos logins (mínimo de 32 caracteres em produção) | Sim |
| `NODE_ENV=production` | Em servidor publicado | Sim, em produção |
| `GEMINI_API_KEY` (e opcionalmente `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`) | Conect IA | Não (sem a chave o chat avisa que a IA não está ativa) |
| `RESEND_API_KEY`, `MAIL_FROM`, `CRISIS_MAIL_FROM`, `APP_URL` | E-mails (recuperação de senha e aviso do Modo crise) | Não |
| `ALLOWED_ORIGINS`, `RATE_LIMIT_STORE`, `TRUST_PROXY`, `DB_SSL`, `DB_SSL_CA` | Ajustes de segurança e de nuvem | Não |
| `ALLOW_DEV_RESET_TOKEN`, `GEMINI_API_BASE`, `RESEND_API_URL`, `SOMENTE_BANCO_LOCAL` | **Só testes locais** (as três primeiras são ignoradas em produção) | Não |

"Produção" para o servidor é `NODE_ENV=production` **ou** o Vercel: mesmo que `NODE_ENV` seja esquecido no painel, no Vercel continuam valendo a exigência de `JWT_SECRET` com 32+ caracteres, o bloqueio das contas `@conecttea.local` e o desligamento das variáveis só de teste.

### 4. Iniciar
```bash
npm start                      # site + API em http://localhost:3333  (confira em /api/health)
npm run dev                    # o mesmo, reiniciando sozinho ao salvar um arquivo (node --watch, nativo do Node 22)
```
O próprio servidor entrega o site: abra `http://localhost:3333` e use a API real com o banco.

**Modo demonstração (sem banco):** sirva a pasta `frontend/` com um servidor estático, por exemplo a extensão **Live Server** do VS Code (clique direito em `frontend/index.html`). Em `localhost` fora da porta 3333 o site guarda tudo no navegador. Contas da demonstração: `demo@conecttea.local` e `admin@conecttea.local`, senha `123456` (ou o atalho em `demo.html`). Para o chat nesse modo, rode também `npm run ai`.

- Contas do instalador local (`banco-completo.sql`): `admin@conecttea.local` / `admin123`, `demo@conecttea.local` / `123456` e `profissional@conecttea.local` / `123456`. **Existem só para testes locais** e são recusadas em produção (`NODE_ENV=production` ou Vercel). Em servidor público use `banco-completo-nuvem.sql` (sem contas) e crie o administrador com `node backend/database/criar-admin.js`.
- Novas senhas precisam de **8 ou mais caracteres, com letras e números** (as contas de teste antigas continuam entrando).

## Testes

Os testes chamam a API em execução e **criam dados**: use sempre um banco de teste, nunca o de produção (eles se recusam a rodar contra endereços que não sejam `localhost`).

```bash
# terminal 1: Gemini simulado (testa o chat sem chave e sem custo)
npm run gemini:simulado
# terminal 2: API ligada a um banco de TESTE (banco-completo.sql) e ao simulador
#   (no backend/.env de teste: GEMINI_API_BASE=http://127.0.0.1:3399/v1beta  e  GEMINI_API_KEY=chave-de-teste)
npm start
# terminal 3
npm test                    # 217 testes em 12 arquivos: api, dashboard, care, me, seguranca, ia, conta, v2, producao, mundo, rotina e conteudos
npm run verificar:paginas   # abre as 35 páginas no Chrome (computador, tablet e celular): erros, CSP, rolagem e capturas
npm run testar:fluxos       # cadastro, login, chat e avaliação 👍/👎, Minhas publicações, temas, permissões, topo no celular e modo demonstração
```
O limite de cadastros é de 10 por hora por endereço: se repetir os testes em menos de uma hora, reinicie a API. Os testes não enviam e-mails e nunca chamam o Gemini real. Use o **Node 22** (o mesmo do Vercel e da CI). `producao.test.js` não precisa da API: confere as travas de produção em processos separados.

Outros roteiros (em `backend/scripts/`): `testar-ia.js` (diagnóstico com chamadas reais ao Gemini) e `e2e-completo.js` (roteiro completo contra uma API e banco de teste). A integração contínua (`.github/workflows/testes.yml`) cria um MySQL, instala o banco, aplica as migrações 007 a 011 (para conferir que são idempotentes), sobe o Gemini simulado e roda `npm test` a cada push.

## Serviços externos

- **Google Gemini:** chave em <https://aistudio.google.com/app/apikey>, usada **só no servidor**. O uso tem cota do Google. Detalhes, limites e como testar em [`docs/14-conect-ia-gemini.md`](docs/14-conect-ia-gemini.md).
- **Resend:** envia a recuperação de senha e o aviso do Modo crise. Exige uma chave e um **domínio de envio verificado**. Sem essa configuração nenhum e-mail é enviado e as telas avisam isso, sem simular o envio.

## Publicação

Banco em nuvem, GitHub e Vercel, passo a passo, em [`docs/13-deploy-vercel.md`](docs/13-deploy-vercel.md). As variáveis do `.env` são cadastradas no painel do Vercel marcando **somente Production**, com `NODE_ENV=production` e Node.js 22.x. Se marcadas também em Preview, os deploys de teste gravariam no banco real; se precisar de Preview, use um segundo banco, só de teste, com variáveis marcadas só em Preview. No **Aiven**, o certificado da CA (`DB_SSL_CA`) é obrigatório — o passo a passo está no guia.

Segurança já configurada: CSP rígida no site (`vercel.json`), CORS só para o próprio domínio, sessões encerradas ao trocar a senha, limite de tentativas compartilhado no banco, rascunhos e permissões de profissionais verificados no servidor, contas de teste e atalhos de desenvolvimento desligados em produção e e-mails enviados só para o Resend oficial.

## Documentação

Índice completo em [`docs/README.md`](docs/README.md): visão geral, requisitos, arquitetura, banco de dados, API, segurança e acessibilidade, testes e histórico. Rotina de backup do banco em [`docs/15-backup.md`](docs/15-backup.md).

**Privacidade:** a [Política de privacidade](frontend/privacidade.html) e os [Termos de uso](frontend/termos.html) ficam no próprio site (públicos, sem login). Cada pessoa pode baixar todos os seus dados (JSON) e excluir a própria conta em *Configurações › Perfil*.

## Licença

**Ainda não definida.** Enquanto nenhuma licença for escolhida pela autoria do projeto, valem os direitos autorais padrão (todos os direitos reservados): o código e os conteúdos não podem ser reutilizados ou redistribuídos sem autorização. Os materiais da Biblioteca pertencem às respectivas fontes, que são sempre indicadas e linkadas.
