# 24 · Inventário de funcionalidades e tecnologias

Levantamento de 06/12/2026, feito a partir do **código** (não da memória nem dos textos). Parte da auditoria do TCC ([23](23-auditoria-tcc.md)).

## Como ler

**Onde está:**
- **Prod.** = está na produção (`main`, versão 2.0).
- **Branch** = só na `feature/mundo-tea`, ainda não publicada.

**Situação:**

| Código | Significado |
|---|---|
| ✅ | Funcionando e testado: há teste automatizado de API e/ou verificação no navegador, aprovados em 06/12/2026. |
| 🔎 | Implementado, precisa de validação: a página abre sem erros (verificador de páginas), mas a interação não tem teste automatizado. Validar manualmente antes da banca. |
| 🟡 | Parcial. |
| ⛔ | Não implementado. |
| 🔌 | Depende de configuração externa. |

**Testes citados:**
- Arquivos `backend/tests/*.test.js`: testes de API (`npm test`).
- "Fluxos": `npm run testar:fluxos` (navegador real).
- "Páginas": `npm run verificar:paginas` (35 páginas × computador/tablet/celular).

As saídas estão em `docs/evidencias/2026-12-06-*.txt`.

Todos os testes rodaram num **banco MySQL local de teste**, com o Gemini **simulado**. Nada disso comprova o funcionamento na produção, que é tratado em [23 §2 (A8)](23-auditoria-tcc.md).

---

## 1. Inventário

| # | Funcionalidade | Objetivo e como funciona | Quem usa | Onde está (página · código) | Como foi testada | Situação | Limitações |
|---|---|---|---|---|---|---|---|
| 1 | **Cadastro, login e sessão** | Conta com e-mail e senha (8+ caracteres, letras e números); JWT; bloqueio após 5 senhas erradas; trocar a senha encerra as outras sessões. | Todos | Prod. · `entrar.html`, `cadastro.html` · `authController`, `middlewares/auth.js` | `api.test.js`, `seguranca.test.js`, fluxos | ✅ | Sem login social (RF15). |
| 2 | **Recuperação de senha** | Token de uso único guardado só como hash; e-mail pelo Resend. | Todos | Prod. · `recuperar-senha.html`, `redefinir-senha.html` · `mailService.js` | `seguranca.test.js` (sem provedor real) | 🔌 | E-mail **nunca enviado de verdade**: depende de `RESEND_API_KEY` e de domínio verificado. |
| 3 | **Perfis de acesso** | Usuário, profissional e administrador; o papel é conferido no banco a cada ação administrativa. | Todos | Prod. · `middlewares/auth.js` | `api.test.js` (401/403), `seguranca.test.js` | ✅ | Troca de papel pelo admin sem teste automatizado (`docs/07` §7.5). |
| 4 | **Biblioteca** | 393 materiais em 15 temas, com fonte original, busca, filtros (tema, formato, público, idade, etapa, idioma, gratuito), vídeo embutido. | Todos | Prod. (formatos e miniaturas: Branch) · `biblioteca.html`, `artigo.html` · `resourceController`, `catalog*.js` | `api.test.js`, `v2.test.js`, `conteudos.test.js` (formatos), páginas | ✅ | Links externos podem mudar (`scripts/verificar-links.js`). Conteúdo não revisado por profissional. |
| 5 | **Minhas publicações / gestão de conteúdo** | Profissional cria e edita os próprios materiais (rascunho e publicado); só o admin exclui. | Profissional, admin | Prod. · `publicacoes.html` | `v2.test.js`, `seguranca.test.js`, fluxos | ✅ | Só links (sem upload de arquivos). |
| 6 | **Conect IA** | Chat com Google Gemini; conversas salvas; cita até 4 materiais reais da Biblioteca e (na Branch) temas e situações do site; não diagnostica nem prescreve; avaliação 👍/👎. | Todos | Prod. · `chat.html` · `aiService.js`, `conteudoContexto.js` (Branch) | `ia.test.js`, `v2.test.js`, `conteudos.test.js`, fluxos (com IA **simulada**) | ✅ local · 🔌 real | IA real testada pela última vez em 22/11/2026 (`docs/11` §1). Depende de `GEMINI_API_KEY` e da cota do Google. Qualidade não avaliada por especialista. |
| 7 | **Central de ferramentas** | Respiração guiada, modo foco/cronômetro, checklist, agenda e lembretes, "Agora e depois", cartões de comunicação, "Como estou", "O que estou precisando", mapa do momento. | Todos | Prod. · `ferramentas.html`, `configuracoes-ferramentas.html` | Lembretes e checklist: `api.test.js`; demais: páginas | ✅ API · 🔎 telas | Lembretes não disparam alerta na hora marcada (a tela avisa). |
| 8 | **Simulador de situações sociais** | 18 cenários, 216 respostas, com feedback acolhedor; progresso só no navegador. | Todos | Prod. · `simulador.html` · `scenarios*.js` | Páginas | 🔎 | Progresso não vai para a conta. O artigo diz "6 cenários e 72 respostas" (ver [23](23-auditoria-tcc.md) A4). |
| 9 | **Sons ambientes** | Citado no artigo e num card da página inicial. | — | Só rótulos em `index.html` | — | ⛔ | Não existe áudio nem ferramenta ([23](23-auditoria-tcc.md) C3). |
| 10 | **Modo crise** | Passos de baixo estímulo; pessoa de confiança; aviso por e-mail com autorização e limites. | Pessoa autista, família | Prod. · `configuracoes-ferramentas.html?modo=crise` · `careController` | `care.test.js` | ✅ telas e regras · 🔌 e-mail | O e-mail depende do Resend (nunca enviado de verdade). |
| 11 | **Meu plano, Primeiros passos, Minha evolução** | Objetivos pessoais; boas-vindas opcional; registro do caminho (só registros reais, sem pontuação comparativa). | Todos | Prod. · `meu-plano.html`, `primeiros-passos.html`, `evolucao.html` | `care.test.js`, `me.test.js`, `dashboard.test.js` | ✅ | — |
| 12 | **Painel (Início logado) e notificações do dia** | Resumo com atividade real; avisos do dia dentro do site. | Todos | Prod. · `painel.html` · `dashboard` | `dashboard.test.js` | ✅ | Notificações só dentro do site (sem push). |
| 13 | **Favoritos e histórico** | Materiais favoritos e vistos; na Branch também temas, situações e seções, com "continuar" e "limpar". | Todos | Prod. (conteúdos: Branch) · `favoritos.html`, `historico.html` | `api.test.js`, `conteudos.test.js`, fluxos | ✅ | — |
| 14 | **Opinião e Central de ajuda** | Feedback privado (visto pelo admin); ajuda com busca. | Todos | Prod. · `opiniao.html`, `ajuda.html` | `me.test.js`, páginas | ✅ | — |
| 15 | **Administração** | Usuários (busca, filtro, paginação, papel), temas, estatísticas, avaliações da IA e opiniões. | Admin | Prod. · `admin.html` · `adminController` | `api.test.js`, `conta.test.js`, `v2.test.js`, fluxos | ✅ | Troca de papel sem teste automatizado. |
| 16 | **Configurações e acessibilidade** | Tema claro/escuro, conforto (Padrão/Calmo/Mínimo), tamanho do texto, reduzir movimento (respeita o sistema), alto contraste, espaçamento, foco visível, "pular para o conteúdo", diálogos acessíveis. | Todos | Prod. · `configuracoes-*.html` · `theme.js`, `comfort.js`, `access.js` | `api.test.js` (preferências), fluxos (teclado e diálogos), páginas (rolagem, CSP) | ✅ | Sem auditoria WCAG formal nem teste com leitor de tela por pessoa usuária. |
| 17 | **Privacidade: exportar e excluir a conta** | Exporta todos os dados em JSON (sem senha nem token); exclusão com senha e frase de confirmação; políticas públicas. | Todos | Prod. · `configuracoes-perfil.html`, `privacidade.html`, `termos.html` | `conta.test.js`, fluxos | ✅ | Revisão jurídica das políticas e e-mail oficial de contato pendentes (`docs/11` §4). |
| 18 | **Modo demonstração** | O site funciona sem banco, com dados no navegador. Só liga em `localhost` ou em arquivo local. | Avaliação, plano B | Prod. · `js/api.js`, `demo.html` | Fluxos ("demonstração: ...") | ✅ | Não é a produção: os dados ficam só naquele navegador. |
| 19 | **Mundo TEA** | 12 desafios do cotidiano e 6 histórias interativas, sem certo/errado; pontos calculados no servidor; medalhas e histórico. | Todos | **Branch** · `mundo-tea.html` · `mundoController`, migração 012 | `mundo.test.js`, `conteudos.test.js`, fluxos | ✅ local | Não publicado. Precisa da migração 012 na produção. |
| 20 | **Minha Rotina** | Rotinas visuais com 4 modelos, atividades com ícone ou imagem, ordem, "Agora", progresso, recomeçar e duplicar. | Pessoa autista, família | **Branch** · `minha-rotina.html` · migração 013 | `rotina.test.js`, fluxos (inclui teclado e celular) | ✅ local | Não publicado. |
| 21 | **Comunicador visual (CAA)** | 8 categorias de cartões com símbolos; montar frase, ouvir (voz do aparelho), tela cheia, frases salvas, cartões próprios com imagem. | Pessoa autista, família, escola | **Branch** · `comunicador.html` · migração 014 | `conteudos.test.js` (regras e API), páginas | ✅ API · 🔎 tela | Não publicado. A voz depende do navegador e do aparelho. Interação na tela sem teste automatizado. |
| 22 | **Central de Conhecimento** | 15 temas em 4 grupos, com explicação simples, exemplos, orientações e referências reais da Biblioteca. | Todos | **Branch** · `conhecimento.html` · `conhecimento-dados.js` | `conteudos.test.js`, páginas | ✅ dados/API · 🔎 tela | Não publicado. Conteúdo sem revisão por profissional. |
| 23 | **Situações do cotidiano** | 12 situações com o que fazer, o que evitar e referências. | Todos | **Branch** · `situacoes.html` | `conteudos.test.js`, páginas | ✅ dados/API · 🔎 tela | Igual ao item 22. |
| 24 | **Famílias e Educadores** | Duas abas com conteúdos separados, materiais filtrados por público e perguntas frequentes. | Famílias, professores | **Branch** · `familias-educadores.html` · `apoio-dados.js` | `conteudos.test.js`, páginas | ✅ dados/API · 🔎 tela | Igual ao item 22. |
| 25 | **Identidade "Acolhida"** | Nova identidade visual: cores por módulo, menu em grupos, capas da Biblioteca. | Todos | **Branch** · `css/identidade.css`, `topnav.js` | Páginas (inclui contraste) | ✅ | As capturas em `docs/screenshots/atual` são anteriores a ela. |
| 26 | **Segurança e operação** | CSP rígida, CORS, cabeçalhos, limites por IP e por conta (no banco, no Vercel), travas de produção, trava de ambiente do Preview. | — | Prod. (trava de Preview: local, não commitada) · `app.js`, `rateLimit.js`, `config/ambiente.js` | `seguranca.test.js`, `producao.test.js` | ✅ | Preview com banco de testes aguarda as etapas do autor (`docs/22`). |

### Resumo por categoria

| Categoria | Itens |
|---|---|
| **Funcionando e testado** (local) | 1, 3, 4, 5, 6 (IA simulada), 10 (sem e-mail), 11–20, 25, 26 |
| **Implementado, precisa de validação manual** | 7 (telas das ferramentas), 8 (simulador), 21–24 (telas) |
| **Parcial** | 3 e 15 (troca de papel sem teste), 16 (sem auditoria WCAG formal) |
| **Não implementado** | 9 (sons ambientes), login social, teste com o público-alvo |
| **Depende de configuração externa** | 2 e 10 (Resend), 6 real (Gemini), 19–24 em produção (migrações 012–014 + publicação), Preview (TiDB e Vercel) |

---

## 2. Tecnologias

### Do produto (o que roda para a pessoa usuária)

| Camada | Tecnologia | Uso |
|---|---|---|
| Front-end | HTML5, CSS3, JavaScript puro (sem framework e sem build) | 35 páginas; service worker para cache do site |
| Back-end | Node.js 22.x, Express 4 | API REST com 100 endpoints (`docs/05`) |
| Bibliotecas do back-end | `mysql2`, `jsonwebtoken` (JWT), `bcryptjs`, `dotenv` | Banco, sessão e senhas |
| Banco de dados | MySQL 8 (local) / **TiDB Cloud** (produção, compatível com MySQL, TLS) | 27 tabelas, 30 chaves estrangeiras (`docs/04`) |
| Hospedagem | **Vercel** (site estático + função serverless em `api/index.js`) | Produção a partir da `main` |
| Inteligência artificial | **Google Gemini API** (chave só no servidor; modelo principal + reservas) | Conect IA |
| E-mail | **Resend** (opcional) | Recuperação de senha e aviso do Modo crise |
| Navegador | Web Speech API (voz do Comunicador, Branch), `localStorage` (modo demonstração e progresso do simulador) | — |

### Só de desenvolvimento (não vão para a produção)

| Ferramenta | Uso |
|---|---|
| Git e GitHub | Versionamento (36 commits na branch, desde 19/10/2026) |
| GitHub Actions | Integração contínua: `npm test` a cada push (`.github/workflows/testes.yml`) |
| `node:test` | 217 testes de API em 12 arquivos |
| Gemini simulado (`backend/tests/support/gemini-simulado.js`) | Testar a IA sem chave e sem custo |
| Google Chrome via CDP (`backend/scripts/verificar-paginas.js`, `testar-fluxos-navegador.js`) | Verificação de páginas e fluxos pela tela |
| Scripts geradores (`scripts/`) | SQL da Biblioteca, documentação de banco e API, Kanban, verificação de links |
| VS Code + Live Server | Edição e modo demonstração |
| Trello / Kanban (`docs/06`) | Planejamento |
| Google Forms | Questionário da pesquisa (139 respostas declaradas, [23](23-auditoria-tcc.md) A1) |
| Canva | Slides |
| Figma | **PENDENTE DE CONFIRMAÇÃO:** foi usado nos protótipos? |

### Arquitetura (resumo)

Navegador (HTML/CSS/JS) → `fetch` com JWT → **Vercel** (arquivos estáticos + função `api/index.js` → Express) → **TiDB Cloud** (MySQL) e, quando necessário, **Gemini** (IA) e **Resend** (e-mail). Detalhes em [03 · Arquitetura](03-arquitetura.md).
