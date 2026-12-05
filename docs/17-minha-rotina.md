# 17 · Minha Rotina — rotina visual interativa

Ferramenta para organizar atividades do dia a dia em cartões visuais (`frontend/minha-rotina.html`; menu **Meu espaço › Minha Rotina**, menu "Mais" do celular, busca global, Central de ferramentas e Central de ajuda).

## O que a pessoa pode fazer

| Recurso | Como funciona |
|---|---|
| Criar, editar e excluir rotinas | Nome (até 80 caracteres) e momento do dia (Manhã, Escola, Tarde, Noite ou Outro). Excluir pede confirmação. |
| Atividades | Nome (obrigatório), descrição (até 300), horário (`HH:MM`, opcional) e **um ícone (20 opções) ou uma imagem própria** (PNG/JPEG/WEBP, reduzida no navegador para até ~110 KB). |
| Sequência | **Subir / Descer** em cada atividade (teclado e leitor de tela) ou **Ordenar pelo horário** (as sem horário vão para o fim). |
| Concluir | Botão "Marcar como feita" em cada cartão. A primeira não feita aparece como **Agora**. |
| Progresso | Barra (com `role="progressbar"`) e "x de y atividades feitas", na lista e na rotina. Rotina completa mostra uma mensagem calma, sem animação. |
| Reutilizar | **Recomeçar** (desmarca tudo, sem apagar) e **Duplicar** (cópia com as mesmas atividades). |
| Modelos | Manhã, Escola, Tarde e Noite (6 atividades cada). Viram uma rotina da pessoa, que pode mudar tudo. |

Limites: 30 rotinas por conta e 30 atividades por rotina.

## Como funciona

* **Regras em um arquivo só:** `frontend/js/rotina-dados.js` (ícones permitidos, modelos e validação). É usado pelo navegador (variável `MinhaRotina`) **e** pelo servidor (`require`), então as regras são iguais nos dois lados. **O servidor sempre valida de novo.**
* **Página:** `frontend/js/pages/minha-rotina.js` + `frontend/css/minha-rotina.css`. Telas por endereço: (vazio) lista e modelos, `#nova`, `#rotina/<id>` (fazer a rotina) e `#rotina/<id>/editar`.
* **Servidor:** `backend/src/routes/rotinaRoutes.js`, `controllers/rotinaController.js` e `models/rotinaModel.js`.
* **Modo demonstração:** `frontend/js/api.js` responde às mesmas rotas, com as mesmas regras, guardando tudo só no navegador.
* Abrir a página conta como uso de ferramenta em **Minha evolução** (`rotina`).

## API (todas exigem login)

| Método | Rota | Corpo |
|---|---|---|
| GET | `/api/rotinas/status` | — (`{ available }`; não dá erro antes da migração) |
| GET | `/api/rotinas` | — (lista sem imagens, com o progresso de cada rotina) |
| POST | `/api/rotinas` | `{ titulo, periodo }`, ou `{ modelo: 'manha' }`, ou `{ copiarDe: id }` |
| GET / PUT / DELETE | `/api/rotinas/:id` | PUT: `{ titulo?, periodo? }` |
| POST | `/api/rotinas/:id/recomecar` | — |
| PUT | `/api/rotinas/:id/ordem` | `{ ids: [...] }` (todas as atividades, uma vez cada) |
| POST | `/api/rotinas/:id/atividades` | `{ titulo, descricao?, horario?, icone?, imagem? }` |
| PUT / DELETE | `/api/rotinas/:id/atividades/:atividadeId` | PUT: só os campos que mudam |
| PUT | `/api/rotinas/:id/atividades/:atividadeId/concluida` | `{ concluida: true \| false }` |

Respostas de alteração devolvem a rotina inteira, já com `progresso`. Erros: `400` (dados inválidos), `401` (sem login), `404` (não existe **ou é de outra conta**: a API não revela qual), `409` (limite de rotinas/atividades), `429` (mais de 120 alterações por minuto na mesma conta), `503` (migração 013 não aplicada).

## Segurança e privacidade

* **Toda consulta filtra por `user_id`** (inclusive as das atividades, que também guardam `user_id`). Uma conta não lê, não altera, não copia e não exclui a rotina de outra (testado).
* Validação no servidor: textos com limite de tamanho e sem `<` `>`, horário `HH:MM`, ícone de uma lista fechada, imagem só `data:image/png|jpeg|webp;base64` com tamanho máximo (bloqueia SVG, links externos e `javascript:`).
* Na página, todo texto passa por `escapeHtml`. A lista não envia imagens.
* Excluir a conta apaga as rotinas (`ON DELETE CASCADE`). **"Meus dados"** inclui `minhas_rotinas` e `minhas_rotinas_atividades`.
* A página sugere não enviar imagens com rostos ou dados de outras pessoas.

## Banco de dados

Migração **aditiva** `backend/database/migracoes/013-minha-rotina.sql`: cria só as tabelas `routines` e `routine_steps`. Idempotente. Para desfazer: `013-minha-rotina-desfazer.sql` (remove as duas tabelas e as rotinas salvas). O `schema.sql` e os instaladores `banco-completo*.sql` já incluem as tabelas.

Antes da migração a página abre, mostra os modelos e avisa que ainda não dá para salvar.

**Em produção:** faça backup ([15 · Backup](15-backup.md)) e rode a migração 013 **antes** de publicar esta versão.

## Acessibilidade e conforto

* Usa os tokens do site: tema claro/escuro, **Calmo** e **Mínimo** (sem fundos nos ícones, barra sem transição), alto contraste (bordas mais grossas), `forced-colors`, tamanho da fonte e espaçamento de linhas.
* Pouco estímulo: uma cor de destaque (a da marca), sem sons, sem confete, sem animações (a única transição, da barra, some com movimento reduzido).
* Teclado: botões de verdade, ícones como grupo de rádio nativo (setas), `Esc` fecha o formulário, foco volta para o botão usado depois de marcar/mover/salvar, confirmação de exclusão com foco em "Cancelar".
* Leitor de tela: anúncios em `aria-live` ("Escovar os dentes: feita. 3 de 6 feitas"), `aria-pressed` no botão de concluir, rótulos com o nome da atividade.
* Celular: cartões em uma coluna, botão de marcar com 48 px de altura, sem rolagem lateral.

## Testes

* API: `backend/tests/rotina.test.js` (em `npm test`) — regras de validação, criar/editar/excluir, modelos, duplicar, reordenar, concluir/recomeçar, limite, **isolamento entre contas** e exportação. Não cria contas e apaga tudo o que cria.
* Navegador: seção "Minha Rotina" em `npm run testar:fluxos` (API real, imagem, teclado, celular e modo demonstração) e as telas em `npm run verificar:paginas`.
