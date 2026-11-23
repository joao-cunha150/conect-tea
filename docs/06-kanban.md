# 6. Quadro Kanban — backlog detalhado

Cada atividade foi **fracionada** em cartões pequenos e verificáveis, com **descrição**, **critérios de aceite**, tipo, prioridade, estimativa (pontos de esforço relativos: 1 = muito pequeno, 8 = grande) e **evidência** (arquivo ou teste que comprova).

**Resumo:** 72 cartões · ✅ 55 concluídos · 🔄 4 em andamento · 📋 13 no backlog · 247 pontos no total.

> Pontos são estimativas de planejamento. Responsáveis e datas reais de cada cartão devem ser preenchidos no quadro online (Trello/GitHub Projects) a partir do CSV `docs/kanban/kanban.csv`.

## Resumo por coluna

| Coluna | Cartões | Pontos |
|---|---|---|
| Backlog | 13 | 72 |
| Em andamento | 4 | 11 |
| Concluído | 55 | 164 |

## Resumo por épico

| Épico | Concluídos | Em andamento | Backlog |
|---|---|---|---|
| E01 Descoberta e documentação | 7 | 0 | 1 |
| E02 Banco de dados | 5 | 0 | 0 |
| E03 Autenticação e segurança | 8 | 0 | 2 |
| E04 Biblioteca de recursos | 7 | 1 | 1 |
| E05 Personalização do usuário | 5 | 0 | 0 |
| E06 Chat com IA | 6 | 0 | 1 |
| E07 Ferramentas de apoio | 4 | 0 | 0 |
| E08 Administração | 3 | 0 | 1 |
| E09 Interface e acessibilidade | 5 | 1 | 2 |
| E10 Qualidade e testes | 1 | 1 | 2 |
| E11 Deploy e DevOps | 4 | 1 | 0 |
| E12 Evolução futura | 0 | 0 | 3 |

## E01 Descoberta e documentação

### C01 — Definir problema, objetivos e escopo
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 1 · Descoberta e planejamento**
- **Descrição:** Descrever o problema (informação dispersa e pouco confiável sobre TEA), objetivo geral e específicos, público-alvo e o que fica fora do escopo.
- **Critérios de aceite:** Documento com problema, objetivos, público, justificativa e escopo aprovado pelo orientador.
- **Evidência:** docs/01-visao-geral.md

### C02 — Levantar requisitos funcionais e não funcionais
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 1 · Descoberta e planejamento**
- **Descrição:** Listar requisitos numerados (RF/RNF), com prioridade, e ligar cada um a tela, endpoint e teste.
- **Critérios de aceite:** Tabela de requisitos com rastreabilidade para tela e teste; sem requisito sem dono.
- **Evidência:** docs/02-requisitos.md

### C03 — Mapear aplicações de referência e escolher a stack
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 1 · Descoberta e planejamento**
- **Descrição:** Comparar alternativas (SPA com framework x HTML/JS puro; MySQL x NoSQL) e justificar a stack adotada.
- **Critérios de aceite:** Justificativa registrada na seção de arquitetura.
- **Evidência:** docs/03-arquitetura.md

### C04 — Entrevistar/observar o público-alvo (famílias, professores, pessoas autistas)
- **Status:** Backlog · **Tipo:** Pesquisa · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Realizar entrevistas curtas ou questionário para validar necessidades e priorizar temas. Exige termo de consentimento e cuidado ético.
- **Critérios de aceite:** Mínimo de 5 respostas registradas e priorização revisada com base nelas.
- **Evidência:** —

### C05 — Documentar banco de dados (ER e dicionário)
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Gerar diagrama ER e dicionário de dados a partir do banco real.
- **Critérios de aceite:** 10 tabelas, 12 chaves estrangeiras e todas as colunas documentadas automaticamente.
- **Evidência:** docs/04-banco-de-dados.md

### C06 — Documentar a API REST
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Listar todos os endpoints com método, caminho e nível de acesso, gerados das rotas.
- **Critérios de aceite:** 42 endpoints listados, com controle de acesso por rota.
- **Evidência:** docs/05-api.md

### C07 — Manual de instalação, execução e deploy
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Escrever passo a passo para rodar em modo demonstração, local com MySQL e na nuvem (Vercel).
- **Critérios de aceite:** Pessoa externa consegue subir o sistema seguindo apenas o manual.
- **Evidência:** docs/09-manual.md · docs/13-deploy-vercel.md

### C08 — Registrar a evolução das versões
- **Status:** Concluído · **Tipo:** Documentação · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Consolidar o histórico de versões (V8 a V10) e organizar os READMEs antigos.
- **Critérios de aceite:** Linha do tempo com o que mudou em cada versão e arquivos antigos preservados em docs/historico.
- **Evidência:** docs/08-evolucao.md

## E02 Banco de dados

### C09 — Modelar entidades e relacionamentos
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Definir tabelas, chaves e cardinalidades (usuário, recurso, tema, favorito, histórico, conversa, mensagem, lembrete, checklist, preferências).
- **Critérios de aceite:** Modelo ER sem redundância; todas as relações com chave estrangeira.
- **Evidência:** backend/database/schema.sql

### C10 — Criar script de criação do banco (schema)
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Escrever DDL em MySQL/InnoDB, utf8mb4, com índices e exclusão em cascata.
- **Critérios de aceite:** Script roda do zero sem erro em MySQL 8 e MariaDB 10.x.
- **Evidência:** backend/database/schema.sql

### C11 — Popular o catálogo (temas e materiais)
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Cadastrar 9 temas e 107 materiais com tipo, tempo, resumo e link da fonte.
- **Critérios de aceite:** 107 materiais, nenhum sem tema; links de fontes públicas.
- **Evidência:** frontend/js/catalog.js

### C12 — Gerar SQL completo e versão para nuvem
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Criar gerador que produz o SQL completo (local) e sem CREATE DATABASE (Aiven/TiDB), com contas de teste e senhas em bcrypt.
- **Critérios de aceite:** Importação limpa nos dois cenários; 107 recursos e 3 contas após importar.
- **Evidência:** backend/database/gerar-banco-completo.js

### C13 — Ampliar campo de links externos
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Baixa · **Estimativa:** 1 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Aumentar external_url de 255 para 600 caracteres (links do eduCAPES são longos).
- **Critérios de aceite:** Maior link do catálogo (174) cabe com folga.
- **Evidência:** backend/database/banco-completo.sql

## E03 Autenticação e segurança

### C14 — Cadastro de usuário
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Formulário e endpoint de cadastro com validação de nome, e-mail e senha (mínimo 6).
- **Critérios de aceite:** Cria conta e devolve token; e-mail duplicado dá 409; senha curta dá 400.
- **Evidência:** entrar/cadastro.html · tests: Autenticação

### C15 — Login com JWT
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Autenticar por e-mail e senha, devolver token JWT com validade e guardar sessão no navegador.
- **Critérios de aceite:** Senha errada dá 401; token válido acessa /auth/me; token inválido dá 401.
- **Evidência:** authController.js · jwt.js

### C16 — Hash de senhas com bcrypt
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 2 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Nunca armazenar nem devolver senha em texto; usar bcrypt com custo 10.
- **Critérios de aceite:** Resposta de cadastro não contém hash; banco só tem hash.
- **Evidência:** authController.js · teste "não pode vazar o hash"

### C17 — Controle de acesso por papel (RBAC)
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Papéis user, professional e admin; middleware requireRole nas rotas sensíveis.
- **Critérios de aceite:** Usuário comum recebe 403 ao criar recurso e ao abrir o painel admin.
- **Evidência:** middlewares/auth.js · tests: Perfis de acesso

### C18 — Proteção de páginas no frontend
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Redirecionar para o login quando não há sessão válida (requireAuth) e bloquear páginas de admin.
- **Critérios de aceite:** Acessar página protegida sem login redireciona para entrar.html.
- **Evidência:** frontend/js/auth.js

### C19 — Isolamento de dados entre usuários
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Favoritos, histórico, conversas, lembretes e checklist só podem ser lidos pelo dono.
- **Critérios de aceite:** Outro usuário recebe 404 ao abrir conversa alheia; favoritos não vazam.
- **Evidência:** tests: isolado por usuário / autorização

### C20 — Consultas SQL parametrizadas
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 2 pt · **Fase 2 · Fundação (arquitetura, banco, login)**
- **Descrição:** Usar placeholders nomeados em todas as consultas para prevenir SQL Injection.
- **Critérios de aceite:** Nenhuma consulta concatena entrada do usuário.
- **Evidência:** backend/src/models/*.js

### C21 — Limitar abuso da IA
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Limite de 30 requisições por minuto por IP e tamanho máximo de mensagem (4000).
- **Critérios de aceite:** Excesso retorna 429; mensagem longa retorna 413.
- **Evidência:** backend/src/routes/aiRoutes.js

### C22 — Recuperação de senha por e-mail
- **Status:** Backlog · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Enviar e-mail com link de redefinição. Hoje o token só é devolvido fora de produção; falta integrar serviço de e-mail.
- **Critérios de aceite:** E-mail chega ao usuário e a nova senha funciona; token expira.
- **Evidência:** —

### C23 — Login social (Google)
- **Status:** Backlog · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 8 pt · **Fase 6 · Evolução futura**
- **Descrição:** Permitir entrar com conta Google (OAuth 2.0).
- **Critérios de aceite:** Usuário entra sem digitar senha e a conta é criada no banco.
- **Evidência:** —

## E04 Biblioteca de recursos

### C24 — Listar recursos com tema, formato e tempo
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Endpoint e tela que listam materiais com tema, tipo, resumo e minutos.
- **Critérios de aceite:** Catálogo completo (≥100) carrega com tema associado.
- **Evidência:** resourceController.js · biblioteca.html

### C25 — Filtrar por tema e por formato
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Chips de tema (9) e formato (6) com contagem em cada um; filtros combináveis.
- **Critérios de aceite:** Resultado sempre coerente com os chips ativos; "Limpar filtros" restaura.
- **Evidência:** biblioteca.js · tests: filtra

### C26 — Busca por texto
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 2 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Busca por título, resumo, conteúdo e tema, sem diferenciar acentos.
- **Critérios de aceite:** Buscar "PECS" retorna materiais relacionados.
- **Evidência:** biblioteca.js · test busca

### C27 — Filtros por público, duração e ordenação
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Filtrar por público (pessoa, família, escola, profissional) e duração; ordenar por recentes, acessos, tempo e A–Z.
- **Critérios de aceite:** Cada combinação altera o contador de resultados.
- **Evidência:** biblioteca.js

### C28 — Página do material com player de vídeo
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Exibir título, resumo, fonte e vídeo embutido (YouTube/Vimeo); botão para a fonte original.
- **Critérios de aceite:** Vídeo do YouTube aparece embutido; materiais externos abrem a fonte em nova aba.
- **Evidência:** artigo.html · artigo.js

### C29 — Abrir livros, PDFs, cartilhas e podcasts na fonte oficial
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Em vez de hospedar arquivos de terceiros, linkar fontes oficiais e abertas (Ministério da Saúde, eduCAPES, FADERS, Introvertendo).
- **Critérios de aceite:** Cada item de formato externo abre direto o link correto.
- **Evidência:** resource-card.js · catalog.js

### C30 — Curadoria e verificação dos links
- **Status:** Em andamento · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Selecionar fontes confiáveis e criar script que testa todos os links online.
- **Critérios de aceite:** Script lista links com falha; cada link revisado manualmente antes da entrega.
- **Evidência:** scripts/verificar-links.js

### C31 — Contador de visualizações
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 1 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Incrementar views a cada abertura de material.
- **Critérios de aceite:** Duas aberturas seguidas aumentam views em 2.
- **Evidência:** tests: incremento de visualizações

### C32 — Paginação e busca no servidor
- **Status:** Backlog · **Tipo:** Tarefa · **Prioridade:** Média · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Hoje o frontend carrega todos os itens e filtra no navegador. Mover filtros e paginação para a API.
- **Critérios de aceite:** Biblioteca responde rápido com 1000+ materiais.
- **Evidência:** —

## E05 Personalização do usuário

### C33 — Favoritar e desfavoritar materiais
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Botão de coração em cada card, com persistência no banco.
- **Critérios de aceite:** Favorito aparece em /favoritos e some ao desfavoritar.
- **Evidência:** favoritos.html · tests: Favoritos

### C34 — Histórico de materiais acessados
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Registrar automaticamente cada material aberto por usuário logado.
- **Critérios de aceite:** Material aberto aparece em /historico.
- **Evidência:** historico.html · test histórico

### C35 — Recomendações por atividade
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Sugerir materiais do tema mais acessado/favoritado, variando formatos.
- **Critérios de aceite:** Sugestões mudam conforme o uso e não repetem o que já foi visto.
- **Evidência:** explorar.js · experience.js

### C36 — Meu plano (jornada personalizada)
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 5 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Montar plano com objetivos e materiais sugeridos.
- **Critérios de aceite:** Plano exibe materiais coerentes com o objetivo escolhido.
- **Evidência:** meu-plano.html

### C37 — Perfil do usuário e foto
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Editar nome, telefone, nascimento, bio e avatar; trocar senha exigindo a atual.
- **Critérios de aceite:** Alterações persistem; senha atual errada é rejeitada.
- **Evidência:** configuracoes-perfil.html · tests: Perfil

## E06 Chat com IA

### C38 — Conversas persistentes
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Criar, listar, renomear e excluir conversas por usuário, com mensagens salvas no banco.
- **Critérios de aceite:** Conversa criada aparece na lista; excluir remove mensagens (204).
- **Evidência:** chatController.js · tests: Chat

### C39 — Integração com Google Gemini
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Enviar histórico ao Gemini com instrução de sistema (sem diagnóstico, sem inventar fontes) e devolver a resposta.
- **Critérios de aceite:** Com chave configurada a resposta vem do Gemini; sem chave há resposta de apoio.
- **Evidência:** services/aiService.js

### C40 — Formatação de respostas
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Exibir listas, títulos, negrito e links nas respostas da IA.
- **Critérios de aceite:** Resposta com lista vira lista no chat.
- **Evidência:** chat.js (renderMarkdown)

### C41 — Materiais relacionados abaixo da resposta
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Sugerir itens da Biblioteca ligados à pergunta.
- **Critérios de aceite:** Pergunta sobre rotina mostra materiais de rotina.
- **Evidência:** chat.js (relatedFor)

### C42 — Copiar, regenerar e limpar resposta
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 2 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Ações sobre cada resposta e botão de limpar conversa.
- **Critérios de aceite:** Copiar coloca o texto na área de transferência; regenerar substitui a resposta.
- **Evidência:** chat.js

### C43 — Indicador de status e limites
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 1 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Mostrar IA online/offline e contador de 4000 caracteres.
- **Critérios de aceite:** Status muda conforme a chave/servidor.
- **Evidência:** chat.js · /api/ai/health

### C44 — Avaliar qualidade das respostas com especialista
- **Status:** Backlog · **Tipo:** Pesquisa · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Revisar 20 respostas da IA com profissional de saúde/educação e ajustar o prompt.
- **Critérios de aceite:** Planilha de avaliação e prompt revisado.
- **Evidência:** —

## E07 Ferramentas de apoio

### C45 — Respiração guiada
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Exercício de respiração com ritmo calmo.
- **Critérios de aceite:** Ciclo inspirar/segurar/expirar visível e interrompível.
- **Evidência:** configuracoes-ferramentas.html

### C46 — Modo crise (baixo estímulo)
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Interface simplificada com poucas ações e cores calmas.
- **Critérios de aceite:** Ativa e desativa sem perder a sessão.
- **Evidência:** configuracoes-ferramentas.html

### C47 — Checklist de tarefas
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** CRUD de itens com marcar como feito, salvo no banco por usuário.
- **Critérios de aceite:** Criar, marcar, excluir funcionam e persistem.
- **Evidência:** toolsController.js · tests: checklist

### C48 — Agenda e lembretes
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** CRUD de lembretes com título, notas e data.
- **Critérios de aceite:** Lembrete criado aparece na lista, pode ser concluído e excluído.
- **Evidência:** toolsController.js · tests: lembrete

## E08 Administração

### C49 — Painel administrativo
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Estatísticas gerais (usuários, recursos, conversas, mensagens) e lista de contas.
- **Critérios de aceite:** Admin vê números reais; usuário comum recebe 403.
- **Evidência:** admin.html · tests: admin

### C50 — Gerenciar papéis e contas
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Alterar papel e excluir usuários.
- **Critérios de aceite:** Troca de papel reflete no acesso; exclusão remove dados em cascata.
- **Evidência:** adminController.js

### C51 — CRUD de recursos pela interface
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 3 · Funcionalidades centrais**
- **Descrição:** Profissional/admin cria e edita materiais (com link do vídeo ou da fonte); só admin exclui.
- **Critérios de aceite:** Profissional edita mas não exclui (403); admin exclui.
- **Evidência:** resource-form-modal.js · tests: CRUD

### C52 — Upload de PDFs próprios
- **Status:** Backlog · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 8 pt · **Fase 6 · Evolução futura**
- **Descrição:** Permitir enviar arquivos para armazenamento (S3/Blob) em vez de só colar links.
- **Critérios de aceite:** Arquivo enviado abre pelo card.
- **Evidência:** —

## E09 Interface e acessibilidade

### C53 — Identidade visual e design system
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Paleta, tipografia, componentes (cards, chips, botões) e logo em quebra-cabeça com 4 peças.
- **Critérios de aceite:** Mesmo padrão em todas as telas; logo igual em todo o site.
- **Evidência:** css/conect-v10.css · js/icons.js

### C54 — Tema claro e escuro
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Alternar tema e guardar preferência por usuário.
- **Critérios de aceite:** Todas as telas legíveis nos dois temas.
- **Evidência:** js/theme.js

### C55 — Tamanho de fonte ajustável
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Três níveis (normal, grande, extra grande).
- **Critérios de aceite:** Texto e layout acompanham sem quebrar.
- **Evidência:** js/font-scale.js

### C56 — Reduzir movimento
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Preferência que desativa animações e respeita prefers-reduced-motion.
- **Critérios de aceite:** Nenhuma animação com a opção ativa.
- **Evidência:** js/reduce-motion.js

### C57 — Layout responsivo
- **Status:** Concluído · **Tipo:** Feature · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 4 · Experiência, acessibilidade e IA**
- **Descrição:** Adaptar telas a desktop, tablet e celular (container queries).
- **Critérios de aceite:** Sem rolagem horizontal de 360 a 1920 px nas 10 telas principais (verificado por script).
- **Evidência:** css/conect-v10.css · docs/evidencias/verificar-responsividade.py

### C58 — Navegação por teclado e foco visível
- **Status:** Em andamento · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Garantir foco visível e ordem lógica de tabulação nos componentes.
- **Critérios de aceite:** Todas as ações acessíveis só com teclado.
- **Evidência:** —

### C59 — Auditoria WCAG 2.1 AA
- **Status:** Backlog · **Tipo:** Qualidade · **Prioridade:** Alta · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Medir contraste e semântica com ferramenta (Lighthouse/axe) e corrigir falhas.
- **Critérios de aceite:** Pontuação de acessibilidade ≥ 90 nas telas principais.
- **Evidência:** —

### C60 — Teste de usabilidade com público-alvo
- **Status:** Backlog · **Tipo:** Pesquisa · **Prioridade:** Alta · **Estimativa:** 8 pt · **Fase 6 · Evolução futura**
- **Descrição:** Observar pessoas autistas/famílias usando o sistema e coletar ajustes.
- **Critérios de aceite:** Relatório com problemas encontrados e correções.
- **Evidência:** —

## E10 Qualidade e testes

### C61 — Suíte de testes automatizados da API
- **Status:** Concluído · **Tipo:** Qualidade · **Prioridade:** Alta · **Estimativa:** 8 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** 41 testes (Node test runner) cobrindo autenticação, recursos, favoritos, chat, ferramentas, perfil e permissões.
- **Critérios de aceite:** 41/41 aprovados contra MariaDB; relatório arquivado.
- **Evidência:** backend/tests/api.test.js · docs/evidencias/testes-api.txt

### C62 — Testar recuperação de senha e ações restantes do admin
- **Status:** Backlog · **Tipo:** Qualidade · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 6 · Evolução futura**
- **Descrição:** Adicionar testes para forgot/reset-password, alteração de papel e exclusão de usuário.
- **Critérios de aceite:** Cobertura de todos os endpoints.
- **Evidência:** —

### C63 — Teste ponta a ponta da interface
- **Status:** Backlog · **Tipo:** Qualidade · **Prioridade:** Média · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Automatizar login → biblioteca → favoritar → chat em navegador (Playwright).
- **Critérios de aceite:** Roteiro roda sem erro e sem erros de console.
- **Evidência:** —

### C64 — Roteiro de testes manuais
- **Status:** Em andamento · **Tipo:** Qualidade · **Prioridade:** Média · **Estimativa:** 2 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Checklist de testes manuais por tela, incluindo acessibilidade e responsividade.
- **Critérios de aceite:** Checklist executado e registrado.
- **Evidência:** docs/07-testes.md (seção 7.4)

## E11 Deploy e DevOps

### C65 — Separar app Express do servidor
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Isolar app.js (rotas) de server.js (listen/estático) para reaproveitar no Vercel.
- **Critérios de aceite:** Mesmo app roda local e como função serverless.
- **Evidência:** backend/app.js · api/index.js

### C66 — Configurar Vercel (site + API)
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** vercel.json com saída estática, rewrite /api e função de 30 s.
- **Critérios de aceite:** Endereço público abre o site e /api/health responde.
- **Evidência:** vercel.json · docs/13-deploy-vercel.md

### C67 — Variáveis de ambiente e segredos fora do código
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 1 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** .env.example, .gitignore para .env e chaves apenas no Vercel.
- **Critérios de aceite:** Nenhuma chave no repositório.
- **Evidência:** backend/.env.example · .gitignore

### C68 — Pipeline de integração contínua (GitHub Actions)
- **Status:** Em andamento · **Tipo:** Tarefa · **Prioridade:** Média · **Estimativa:** 3 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Rodar os testes automaticamente a cada push, com MySQL em contêiner.
- **Critérios de aceite:** Workflow verde em cada commit.
- **Evidência:** .github/workflows/testes.yml

### C69 — Controle de versão e histórico organizado
- **Status:** Concluído · **Tipo:** Tarefa · **Prioridade:** Alta · **Estimativa:** 2 pt · **Fase 5 · Qualidade e entrega**
- **Descrição:** Repositório Git com commits temáticos e mensagens descritivas.
- **Critérios de aceite:** git log legível, por área do sistema.
- **Evidência:** .git

## E12 Evolução futura

### C70 — Aplicativo instalável (PWA offline)
- **Status:** Backlog · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Completar manifest e cache para uso offline dos conteúdos salvos.
- **Critérios de aceite:** Instala no celular e abre sem internet.
- **Evidência:** —

### C71 — Painel de métricas de uso
- **Status:** Backlog · **Tipo:** Feature · **Prioridade:** Baixa · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Gráficos de acessos por tema e formato para o administrador.
- **Critérios de aceite:** Dashboard com dados reais.
- **Evidência:** —

### C72 — Conformidade LGPD
- **Status:** Backlog · **Tipo:** Feature · **Prioridade:** Média · **Estimativa:** 5 pt · **Fase 6 · Evolução futura**
- **Descrição:** Termo de uso, política de privacidade, exportar e excluir dados da conta.
- **Critérios de aceite:** Usuário exclui a conta e seus dados pela interface.
- **Evidência:** —
