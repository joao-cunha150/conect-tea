# 16 · Mundo TEA

Seção educativa e interativa do Conect TEA (`frontend/mundo-tea.html`, item **Mundo TEA** no menu lateral e no menu "Mais" do celular).

> **Não é teste.** As atividades não avaliam, não diagnosticam e não classificam ninguém. Pontos e medalhas mostram só o que a pessoa explorou. Os personagens são fictícios e não representam "como pessoas autistas são".

## O que tem

| Parte | Conteúdo |
|---|---|
| **Desafios do cotidiano** | 8 desafios (2 por tema: Comunicação, Inclusão, Rotina, Acolhimento), cada um com 3 situações. Cada situação tem 3 alternativas, **uma atitude mais acolhedora**, explicação de todas as alternativas, um "Para entender" e uma dica. Alguns desafios levam a uma ferramenta ou à Biblioteca. |
| **Histórias interativas** | 4 histórias com ramificações. A pessoa assume o papel de um personagem, escolhe, vê a consequência e chega a um de 3 ou 4 finais (14 no total). Todo final é "acolhedor" ou "de aprendizado", sempre com uma lição; nenhum é "fracasso". |
| **Conquistas** | Pontos, 5 níveis, 15 medalhas (com a data em que foram conquistadas) e o histórico das atividades concluídas. |

> **Fase 2:** +4 desafios, +2 histórias, +4 medalhas e "Para saber mais" com materiais reais da Biblioteca no fim de cada atividade. As 11 medalhas originais valem para o conjunto original (8 desafios, 4 histórias, meio caminho = 240 pontos), para que ninguém perca uma medalha já conquistada. Detalhes em [18 · Fase 2](18-fase2-conteudos-comunicador.md).
| **Personagens** | 7 personagens fictícios e diversos (idades, gêneros, tons de pele, jeitos de se comunicar, incluindo comunicação alternativa), com ilustrações em SVG feitas no próprio código. |

### Pontos

* Desafio: 10 por concluir + 10 por situação em que a escolha foi a atitude mais acolhedora (máx. 40).
* História: 20 por chegar a um final + 20 (final acolhedor) ou 10 (final de aprendizado) (máx. 40).
* **Em cada atividade vale a melhor conclusão**: refazer nunca tira pontos e não acumula sem fim. Total máximo: 480.

## Como funciona

* **Conteúdo e regras em um arquivo só:** `frontend/js/mundo-tea-dados.js`. Ele é carregado pelo navegador (variável `MundoTEA`) **e** pelo servidor (`require`). Assim a pontuação é a mesma nos dois lados e **o servidor sempre recalcula os pontos a partir das escolhas** — o navegador nunca informa quantos pontos ganhou.
* **Página:** `frontend/js/pages/mundo-tea.js` + `frontend/css/mundo-tea.css`. Telas por endereço: `#inicio`, `#desafios`, `#desafio/<id>`, `#historias`, `#historia/<id>`, `#conquistas`, `#personagens`.
* **Modo demonstração:** `frontend/js/api.js` responde às mesmas rotas usando as mesmas regras, com o progresso salvo só no navegador.

## API (todas exigem login)

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/mundo/progresso` | — | `persisted`, `pontos`, `nivel`, `medalhas`, `atividades`, `historico` (50 mais recentes) |
| POST | `/api/mundo/desafios/:id/concluir` | `{ "respostas": [i, i, i] }` (índice da 1ª escolha em cada situação) | `201` com `resultado`, `novasMedalhas`, `progresso` |
| POST | `/api/mundo/historias/:id/concluir` | `{ "caminho": [i, i, …] }` (escolhas do início até um final) | `201` com `resultado`, `novasMedalhas`, `progresso` |

Erros: `400` (respostas/caminho inválidos ou incompletos), `401` (sem login), `404` (atividade inexistente), `429` (mais de 30 conclusões por minuto na mesma conta), `503` (migração 012 não aplicada).

## Banco de dados

Migração **aditiva** `backend/database/migracoes/012-mundo-tea.sql`: cria só a tabela `mundo_tea_progress` (uma linha por atividade concluída; sem texto livre). Idempotente. Para desfazer: `012-mundo-tea-desfazer.sql`. O `schema.sql` e os instaladores `banco-completo*.sql` já incluem a tabela.

* Excluir a conta apaga o progresso (`ON DELETE CASCADE`).
* "Meus dados" (exportação) inclui `mundo_tea_atividades`.
* Antes da migração a página funciona, mas avisa que o progresso não é salvo.

**Em produção:** faça backup ([15 · Backup](15-backup.md)) e rode a migração 012 **antes** de publicar esta versão.

## Acessibilidade

Usa os recursos que o site já tem: tema claro/escuro, Conforto sensorial (Padrão/Calmo/Mínimo), movimento reduzido, alto contraste, tamanho da fonte e espaçamento de linhas. Além disso: alternativas são botões de verdade (teclado), o foco vai para a explicação/consequência depois de cada escolha, anúncios para leitor de tela (`aria-live`), ilustrações com descrição, botão **Ouvir** (leitura em voz alta pelo navegador) e ordem fixa das alternativas (sempre a mesma a cada visita).

## Acrescentar conteúdo

Inclua um item em `DESAFIOS` ou `HISTORIAS` em `mundo-tea-dados.js`, seguindo o formato dos demais. Regras: cada situação de desafio precisa de **exatamente uma** alternativa com `melhor: true`; cada escolha de história aponta (`prox`) para outro nó ou para um final. **Nunca mude o `id`** de uma atividade publicada (o progresso das pessoas fica ligado a ele). Os testes (`backend/tests/mundo.test.js`) percorrem todo o conteúdo.

## Testes

* API: `backend/tests/mundo.test.js` (incluído em `npm test`). Não cria contas novas: usa as contas de teste do banco e funciona também em re-execuções.
* Navegador: seção "Mundo TEA" em `npm run testar:fluxos` (API real e modo demonstração) e as telas do Mundo TEA em `npm run verificar:paginas`.
