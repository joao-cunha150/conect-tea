# 1. Visão geral do projeto

## 1.1 Problema
Famílias, estudantes, professores e pessoas autistas encontram informação sobre o Transtorno do Espectro Autista (TEA) **espalhada, de qualidade variável e difícil de filtrar** — muitas vezes sem indicação de fonte confiável. Falta um ponto único que reúna conteúdo confiável, apoio prático para o dia a dia e uma interface pensada para quem tem sensibilidades sensoriais.

## 1.2 Objetivo geral
Desenvolver o **Conect TEA**, uma aplicação web que reúne conteúdos confiáveis sobre TEA, ferramentas de apoio e um assistente de IA, em uma interface acessível, com contas de usuário e dados persistidos em banco relacional.

## 1.3 Objetivos específicos
1. Organizar um catálogo de **107 materiais** (artigos, vídeos, livros, PDFs, cartilhas e podcasts) em **9 temas**, sempre apontando a **fonte original**.
2. Permitir **cadastro, login e perfis de acesso** (usuário, profissional e administrador).
3. Oferecer **busca e filtros** por tema, formato, público e duração.
4. Personalizar a experiência com **favoritos, histórico, recomendações e plano pessoal**.
5. Disponibilizar um **chat com IA** (Google Gemini) com limites de segurança, que sugere materiais da biblioteca.
6. Prover **ferramentas de apoio** (respiração guiada, modo crise, checklist, agenda/lembretes).
7. Garantir **acessibilidade e conforto sensorial** (tema claro/escuro, fonte ajustável, redução de movimento, layout responsivo).
8. Permitir que **profissionais e administradores** gerenciem o conteúdo e os usuários.
9. Garantir **qualidade e rastreabilidade**: testes automatizados, documentação, Kanban detalhado e histórico de versões.

> **Atualização 06/12/2026:** os números do item 1.3 são os da proposta inicial. Hoje a Biblioteca tem **393 materiais em 15 temas**, e a branch `feature/mundo-tea` acrescenta Mundo TEA, Minha Rotina, Comunicador visual, Central de Conhecimento, Situações do cotidiano e Famílias e Educadores ([24](24-inventario-e-tecnologias.md)).

## 1.4 Público-alvo
Pessoas autistas, familiares e cuidadores, professores e profissionais da saúde e da educação.

## 1.5 Justificativa
Um acesso organizado e confiável à informação apoia o diagnóstico precoce, a inclusão escolar e a garantia de direitos. A decisão de **indicar fontes oficiais e abertas** (Ministério da Saúde, eduCAPES, FADERS/RS, OPAS/OMS, Planalto) em vez de copiar conteúdo protege os **direitos autorais** e mantém a confiabilidade.

## 1.6 Escopo
**Dentro:** itens de 1.3. **Fora (nesta entrega):** diagnóstico ou orientação clínica pela IA; telemedicina; aplicativo nativo; envio de e-mails; upload de arquivos (só links). Veja o backlog em `docs/06-kanban.md`.

## 1.7 O que diferencia de um "site estático de informações"
| Característica | Neste projeto |
|---|---|
| Servidor e API REST | Node.js + Express, **100 endpoints** (`docs/05-api.md`; eram 42 na versão 1) |
| Banco relacional | MySQL / TiDB Cloud, **27 tabelas, 30 chaves estrangeiras** (`docs/04-banco-de-dados.md`; eram 10 e 12 na versão 1) |
| Autenticação e autorização | JWT, bcrypt, 3 papéis (RBAC) |
| Dados por usuário | favoritos, histórico, conversas, lembretes, checklist, preferências |
| CRUD de conteúdo | criar/editar (profissional) e excluir (admin) pela interface |
| Integração externa | Google Gemini (IA generativa) e Resend (e-mails, opcional) |
| Qualidade | **217 testes** automatizados da API (06/12/2026; eram 41 na versão 1), verificação de páginas e de fluxos no navegador |
| Implantação | Vercel (site + API serverless) + MySQL em nuvem |
