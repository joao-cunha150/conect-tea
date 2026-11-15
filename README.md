# Conect TEA — plataforma web de informação e apoio sobre o Transtorno do Espectro Autista

Trabalho de Conclusão de Curso. Aplicação web com **API REST, banco MySQL, autenticação, perfis de acesso, IA generativa e ferramentas de apoio**, em interface acessível e responsiva.

![Início](docs/screenshots/03-inicio.png)

## O que o sistema faz
- **Biblioteca** com 107 materiais (artigos, vídeos, livros, PDFs, cartilhas, podcasts) em 9 temas, com busca e filtros; sempre indica a **fonte original**.
- **Contas e perfis**: usuário, profissional e administrador (JWT + bcrypt).
- **Personalização**: favoritos, histórico, recomendações e plano pessoal.
- **Chat com IA** (Google Gemini) que sugere materiais da biblioteca.
- **Ferramentas**: respiração guiada, modo crise (baixo estímulo), checklist e lembretes.
- **Painel administrativo** e CRUD de conteúdo.
- **Acessibilidade**: tema claro/escuro, fonte ajustável, redução de movimento, layout responsivo.

| Biblioteca | Chat com IA | Painel admin |
|---|---|---|
| ![](docs/screenshots/05-biblioteca.png) | ![](docs/screenshots/11-chat-ia.png) | ![](docs/screenshots/12-painel-admin.png) |

## Stack
HTML/CSS/JS · Node.js + Express · MySQL (mysql2) · JWT · bcrypt · Google Gemini · Vercel · GitHub Actions

## Rodar em 4 comandos
```bash
mysql -u root -p < backend/database/banco-completo.sql
cd backend && cp .env.example .env      # preencha DB_*, JWT_SECRET (e GEMINI_API_KEY, opcional)
npm install && npm start                # http://localhost:3333
npm test                                # em outro terminal: 41 testes
```
Contas: `admin@conecttea.local` / `admin123` · `demo@conecttea.local` / `123456` · `profissional@conecttea.local` / `123456`.
Sem banco: abra `frontend/index.html` com o Live Server (modo demonstração). Publicar na internet: [`DEPLOY-VERCEL.md`](DEPLOY-VERCEL.md).

## Documentação
| | |
|---|---|
| [Resumo para avaliação](docs/00-resumo-para-avaliacao.md) | [Visão geral](docs/01-visao-geral.md) · [Requisitos](docs/02-requisitos.md) |
| [Arquitetura](docs/03-arquitetura.md) | [Banco de dados](docs/04-banco-de-dados.md) · [API](docs/05-api.md) |
| [Kanban detalhado](docs/06-kanban.md) | [Testes](docs/07-testes.md) · [Evolução](docs/08-evolucao.md) |
| [Manual](docs/09-manual.md) | [Segurança e acessibilidade](docs/10-seguranca-acessibilidade.md) |

## Autoria
Autor(es): **[preencher]** · Orientador(a): **[preencher]** · Instituição/curso: **[preencher]** · Ano: **[preencher]**

> Conteúdo educativo. O Conect TEA não substitui avaliação, diagnóstico ou acompanhamento profissional.
