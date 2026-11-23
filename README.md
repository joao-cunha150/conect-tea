# Conect TEA

Plataforma web de **informação e apoio sobre o Transtorno do Espectro Autista (TEA)**, pensada para pessoas autistas, famílias, professores e profissionais. Reúne uma biblioteca de materiais de fontes confiáveis, uma assistente de conversa com IA, ferramentas para o dia a dia e recursos de acessibilidade, em uma interface responsiva e acolhedora.

> Projeto de Trabalho de Conclusão de Curso. O Conect TEA é uma ferramenta de **informação e apoio**: não faz diagnóstico, não prescreve tratamentos e não substitui profissionais de saúde.

![Início](docs/screenshots/atual/02-painel.jpg)

## Objetivo

Tornar o acesso à informação sobre o TEA mais simples, confiável e acessível, com foco em **inclusão, comunicação, organização, autonomia e acolhimento**. Todo material indica a fonte original, e a interface respeita as diferentes necessidades sensoriais e de leitura.

## Principais funcionalidades

- **Biblioteca com 393 materiais** em 15 assuntos (artigos, vídeos, livros, podcasts, cartilhas e PDFs de universidades, órgãos públicos, organizações e vozes autistas), com busca por palavras relacionadas e filtros por assunto, formato, duração, público, faixa etária, etapa de ensino, acesso gratuito, origem e idioma. Favoritos, histórico e "Sugestões para você".
- **Conect IA (Google Gemini):** chat com conversas salvas na conta, que considera o que já foi dito, indica materiais reais da Biblioteca e informa com clareza quando a IA está indisponível. Não diagnostica nem prescreve.
- **Central de ferramentas:** respiração guiada animada, modo foco, cronômetro, checklist, agenda e lembretes, "Agora e depois", cartões de comunicação, "O que estou precisando", "Como estou", mapa do momento, preparador de mudanças, ambiente ideal, kit de apoio e **simulador de situações sociais** (18 cenários).
- **Modo crise:** passos de baixo estímulo, contato de apoio e **aviso por e-mail** a uma pessoa de confiança (com autorização, confirmação e limites de envio).
- **Meu plano, Minha evolução e Primeiros passos:** objetivos pessoais, registro do caminho percorrido (sem pontos nem comparação) e boas-vindas personalizada e opcional.
- **Notificações do dia**, **Opinião** (feedback privado, com visão administrativa) e **Central de ajuda** com busca.
- **Acessibilidade:** tema claro/escuro, conforto sensorial (Padrão, Calmo, Mínimo), tamanho do texto, redução de movimento (inclui o pedido do sistema operacional), alto contraste, espaçamento entre linhas e letras e leitura simplificada.
- **Contas e perfis** (usuário, profissional, administrador) e painel administrativo.
- **Modo demonstração:** o frontend funciona sem banco, com dados no navegador.

| Biblioteca | Conect IA | Respiração guiada |
|---|---|---|
| ![](docs/screenshots/atual/03-biblioteca.jpg) | ![](docs/screenshots/atual/12-conect-ia-chat.jpg) | ![](docs/screenshots/atual/05-respiracao-guiada.jpg) |

| Minha evolução | Preferências e acessibilidade | Identidade visual |
|---|---|---|
| ![](docs/screenshots/atual/08-minha-evolucao.jpg) | ![](docs/screenshots/atual/11-preferencias-e-acessibilidade.jpg) | ![](docs/screenshots/atual/10-identidade-visual.jpg) |

Mais imagens em [`docs/screenshots/atual/`](docs/screenshots/atual/).

## Tecnologias

- **Frontend:** HTML, CSS e JavaScript puros (sem framework e sem etapa de build).
- **Backend:** Node.js (18 ou superior) com Express 4, `mysql2`, JWT (`jsonwebtoken`), `bcryptjs`.
- **Banco de dados:** MySQL 8 / MariaDB 10.5+.
- **Serviços externos:** Google Gemini (IA) e Resend (e-mails), ambos opcionais.
- **Publicação:** Vercel (site estático + função serverless da API) e GitHub Actions (testes).

## Estrutura de pastas

```
conect-tea/
├── frontend/            site estático (HTML, CSS e JS puros)
│   ├── *.html           páginas
│   ├── css/  js/  js/pages/   estilos, scripts compartilhados e scripts de cada página
│   ├── assets/          marca (SVG/PNG) e materiais/ (espaço para PDFs próprios)
│   └── fonts/           fontes locais
├── backend/
│   ├── app.js  server.js  ai-server.js
│   ├── src/             config · controllers · middlewares · models · routes · services · utils
│   ├── database/        schema.sql, instalador, criar-admin.js e migracoes/  (veja database/README.md)
│   ├── scripts/         teste ponta a ponta, teste da IA e prévia local com banco de teste
│   └── tests/           testes automatizados da API (node:test)
├── api/                 ponto de entrada da API no Vercel
├── scripts/             geradores (Biblioteca, marca, documentação) e verificador de links
├── docs/                documentação técnica (índice em docs/README.md)
├── .github/workflows/   testes automáticos (CI)
├── vercel.json  package.json  .vercelignore  .gitignore
```

## Requisitos

- Node.js 18 ou superior e npm.
- MySQL 8 (ou MariaDB 10.5+). Só é necessário para a API real; o modo demonstração dispensa banco.
- Opcional: chave do Google Gemini e conta no Resend.

## Instalação e execução

### 1. Dependências do backend
```bash
cd backend
npm install
```

### 2. Banco de dados
```bash
# cria o banco "conect_tea" com as 19 tabelas, os 393 materiais e 3 contas de TESTE
mysql -u root -p < backend/database/banco-completo.sql
```
Se você já tem um banco de uma versão anterior, use as migrações em ordem; veja [`backend/database/README.md`](backend/database/README.md).

### 3. Variáveis de ambiente
```bash
cd backend
cp .env.example .env     # no Windows: copy .env.example .env
```
Edite `backend/.env` e preencha ao menos `DB_*` e `JWT_SECRET`. Cada variável está explicada no próprio `.env.example`. **Nunca envie o `.env` para o GitHub.**

| Variável | Para quê | Obrigatória |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexão com o MySQL | Sim |
| `JWT_SECRET` | Assinatura dos logins (mínimo de 32 caracteres em produção) | Sim |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Conect IA | Não (sem a chave o chat avisa que a IA não está ativa) |
| `RESEND_API_KEY`, `MAIL_FROM`, `CRISIS_MAIL_FROM`, `APP_URL` | E-mails (recuperação de senha e aviso do Modo crise) | Não |
| `ALLOWED_ORIGINS`, `TRUST_PROXY`, `DB_SSL` | Ajustes de segurança e de nuvem | Não |

### 4. Iniciar o backend
```bash
cd backend
npm start                      # http://localhost:3333  (confira em /api/health)
```

### 5. Iniciar o frontend
O frontend é um conjunto de arquivos estáticos: sirva a pasta `frontend/` com qualquer servidor estático. Por exemplo, a extensão **Live Server** do VS Code (clique direito em `frontend/index.html`) ou:
```bash
python -m http.server 5500 --directory frontend
```
Abra `http://localhost:5500`.

- Em `localhost` o site abre em **modo demonstração** (dados guardados no navegador, sem banco).
- Para usar a **API real** com o backend rodando, abra o console do navegador e execute `localStorage.setItem('conectTea:mode','api')`; depois recarregue a página. (Em um site publicado, como no Vercel, a API real é usada automaticamente.)
- Contas de teste do instalador local: `admin@conecttea.local` / `admin123` e `demo@conecttea.local` / `123456`. **Existem só para testes locais**: nunca use o instalador com contas de teste em um servidor público (para a nuvem existe `banco-completo-nuvem.sql`, sem elas; crie o administrador com `backend/database/criar-admin.js`).

## Testes

Os testes automatizados chamam a API em execução e **criam dados**: use sempre um banco de teste, nunca o de produção.

```bash
# terminal 1: API ligada a um banco de teste criado com banco-completo.sql
cd backend && npm start
# terminal 2
cd backend && npm test          # 80 testes em 4 arquivos (api, dashboard, care e me); URL: TEST_API_URL (padrão http://localhost:3333/api)
```
Cada execução cria contas novas e o limite de cadastros é de 10 por hora por endereço: se repetir em menos de uma hora, reinicie a API. Os testes não enviam e-mails nem chamam o Gemini.

Outros roteiros (em `backend/scripts/`): `testar-ia.js` (diagnóstico da IA, chamadas reais ao Gemini) e `e2e-completo.js` (cadastro, login, conversas com IA, histórico, isolamento entre contas). A integração contínua (`.github/workflows/testes.yml`) cria um MySQL, instala o banco e roda `npm test` a cada push.

## Serviços externos

- **Google Gemini:** chave em <https://aistudio.google.com/app/apikey>, usada **só no servidor**. O uso tem cota do Google. Detalhes, limites e como testar em [`docs/14-conect-ia-gemini.md`](docs/14-conect-ia-gemini.md).
- **Resend:** envia a recuperação de senha e o aviso do Modo crise. Exige uma chave e um **domínio de envio verificado**. Sem essa configuração nenhum e-mail é enviado e as telas avisam isso, sem simular o envio.

## Publicação

Banco em nuvem, GitHub e Vercel, passo a passo, em [`docs/13-deploy-vercel.md`](docs/13-deploy-vercel.md). As variáveis do `.env` são cadastradas no painel do Vercel.

## Documentação

Índice completo em [`docs/README.md`](docs/README.md): visão geral, requisitos, arquitetura, banco de dados, API, segurança e acessibilidade, testes e histórico.

## Licença

**Ainda não definida.** Enquanto nenhuma licença for escolhida pela autoria do projeto, valem os direitos autorais padrão (todos os direitos reservados): o código e os conteúdos não podem ser reutilizados ou redistribuídos sem autorização. Os materiais da Biblioteca pertencem às respectivas fontes, que são sempre indicadas e linkadas.
