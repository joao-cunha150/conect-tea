# Documentação do Conect TEA

Índice dos documentos. O guia de instalação e uso está no [README da raiz](../README.md).

## Para começar
| Documento | Conteúdo |
|---|---|
| [00 · Resumo para avaliação](00-resumo-para-avaliacao.md) | Visão rápida do projeto (versão do Trabalho de Conclusão de Curso). |
| [09 · Manual](09-manual.md) | Como usar o sistema. |
| [13 · Deploy no Vercel](13-deploy-vercel.md) | Banco em nuvem, GitHub e Vercel, com as variáveis de ambiente. |

## Projeto e arquitetura
| Documento | Conteúdo |
|---|---|
| [01 · Visão geral](01-visao-geral.md) | Objetivo, público e escopo. |
| [02 · Requisitos](02-requisitos.md) | Requisitos funcionais e não funcionais. |
| [03 · Arquitetura](03-arquitetura.md) | Camadas, pastas e fluxo das requisições. |
| [04 · Banco de dados](04-banco-de-dados.md) | Diagrama e tabelas. *Gerado do banco real* por `scripts/gerar-docs-tecnicos.js`. Sequência de instalação e migrações: [`backend/database/README.md`](../backend/database/README.md). |
| [05 · API](05-api.md) | Rotas e permissões. *Gerado das rotas* por `scripts/gerar-docs-tecnicos.js`. |
| [10 · Segurança e acessibilidade](10-seguranca-acessibilidade.md) | Decisões e práticas. |
| [14 · Conect IA (Gemini)](14-conect-ia-gemini.md) | Configuração, funcionamento e limites da IA. |
| [15 · Backup do banco](15-backup.md) | Rotina segura de backup: quando fazer, como guardar (criptografado), testar e restaurar. |
| [16 · Mundo TEA](16-mundo-tea.md) | Desafios do cotidiano, histórias interativas, conquistas e personagens: conteúdo, API, migração 012 e testes. |
| [17 · Minha Rotina](17-minha-rotina.md) | Rotina visual interativa: modelos, sequência, conclusão, progresso, API, migração 013, segurança e testes. |
| [18 · Fase 2](18-fase2-conteudos-comunicador.md) | Central de Conhecimento, Situações do cotidiano, Famílias e Educadores, Comunicador visual, formatos da Biblioteca, Mundo TEA ampliado e conteúdos na Conect IA: API, migração 014 e testes. |
| [19 · Identidade visual](19-identidade-visual.md) | Fase 3: identidade "Acolhida", cores por módulo, menu em grupos, capas da Biblioteca, chat, Comunicador e leitura editorial redesenhados, verificação visual. |
| [20 · Auditoria final](20-auditoria-final.md) | Fase 4: funcionalidades, segurança, migrações 012–014, bateria de testes repetível (210/210), variáveis do Vercel/TiDB e checklist antes do deploy. |
| [21 · Publicação](21-publicacao.md) | Fase 5: roteiro de publicação — commit, CI, backup do TiDB com teste de restauração, ordem das migrações, merge, rollback, variáveis e checklist pós-publicação. |
| [22 · Preview com banco de testes](22-preview-banco-de-teste.md) | Preview do Vercel isolado: banco exclusivo de testes no TiDB, trava de ambiente no código, preparo do banco, contas fictícias e verificação ponta a ponta. |

## Auditoria final do TCC (06/12/2026)
| Documento | Conteúdo |
|---|---|
| [23 · Auditoria do TCC](23-auditoria-tcc.md) | Diagnóstico, problemas por prioridade (CRÍTICA a BAIXA), informações a confirmar, riscos, plano de ação, checklist e registro das alterações. |
| [24 · Inventário e tecnologias](24-inventario-e-tecnologias.md) | Cada funcionalidade com situação, onde está e como foi testada; tecnologias do produto × de desenvolvimento. |
| [25 · Apresentação à banca](25-apresentacao-banca.md) | Ordem da apresentação, demonstração ao vivo, plano B e perguntas prováveis. |
| [26 · Evidências e entregáveis](26-evidencias-e-entregaveis.md) | Evidências existentes e faltantes, estrutura de pastas sugerida e lista de entregáveis. |

## Qualidade e histórico
| Documento | Conteúdo |
|---|---|
| [06 · Kanban](06-kanban.md) | Tarefas e evidências (gerado por `scripts/gerar-kanban.js`; dados em [`kanban/kanban.csv`](kanban/kanban.csv)). |
| [07 · Testes](07-testes.md) | Estratégia e resultados de testes (evidências em [`evidencias/`](evidencias/); última execução: `evidencias/2026-12-06-*`). |
| [08 · Evolução](08-evolucao.md) | Como o projeto evoluiu. |
| [11 · Funcionamento real e pendências](11-funcionamento-real-e-pendencias.md) | Testes ponta a ponta com banco e IA reais e o que depende de configuração. |
| [12 · Evolução recente](12-evolucao-ferramentas-simulador-ia-biblioteca-logo.md) | Ferramentas, simulador, Biblioteca ampliada, logo, Modo crise, acessibilidade, Minha evolução, Opinião e Central de ajuda. |
| [Histórico](historico/) | Notas de versões anteriores (mantidas como registro). |

## Imagens
- [`screenshots/atual/`](screenshots/atual/): capturas da interface atual (usadas no README).
- [`screenshots/`](screenshots/): capturas da versão anterior, citadas nos documentos 00 e no histórico.

## Geradores
Os documentos 04, 05 e 06 são gerados; **não os edite à mão**. Veja a pasta [`../scripts/`](../scripts/).
