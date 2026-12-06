# 18 · Fase 2 — Central de Conhecimento, Situações, Famílias e Educadores, Comunicador, Biblioteca, Mundo TEA e Conect IA

> **Orientação geral, não atendimento.** Nenhuma página desta fase diagnostica, avalia ou substitui profissionais de saúde, educação ou orientação jurídica. As referências são **materiais reais da Biblioteca**, com link conferido. Nada é inventado: sem material verificado, o espaço fica para o administrador cadastrar.

## Páginas novas

| Página | O que tem |
| --- | --- |
| `conhecimento.html` — **Central de Conhecimento** | 15 temas em 4 grupos (entender o espectro, dia a dia, inclusão e direitos, família e fases da vida). Cada tema tem introdução, explicação simples, exemplos práticos, orientações, **referências da Biblioteca** e conteúdos relacionados. Tem busca (sem diferenciar acentos), filtro por grupo e por público, favoritos e "marcar como lido". Endereço: `#tema/<id>`. |
| `situacoes.html` — **Situações do cotidiano** | 12 situações (sobrecarga sensorial, comunicação, mudanças inesperadas, barulho, escola, locais públicos, consultas, festas, alimentação, interação, precisar de espaço, ajudar sem invadir). Cada uma tem as 7 partes: o que pode estar acontecendo, como perceber sem presumir, como agir, o que evitar, frases que podem ajudar, como adaptar o ambiente e quando buscar apoio profissional. Há leitura em voz alta e aviso de segurança (SAMU 192, CVV 188). |
| `familias-educadores.html` — **Famílias e Educadores** | Duas abas (`#familias` e `#educadores`) com conteúdos separados, links para temas, situações e ferramentas, materiais da Biblioteca filtrados por público e 8 perguntas frequentes. |
| `comunicador.html` — **Comunicador visual** | 8 categorias de cartões com símbolos. A pessoa monta uma mensagem, reordena, ouve (síntese de voz do aparelho) ou mostra em tela cheia, guarda frases, esconde os cartões que não usa e cria cartões próprios com símbolo ou foto. Parte do princípio de que **cada pessoa se comunica de um jeito**: nada é obrigatório e tudo é personalizável. |

O conteúdo fica em módulos compartilhados (`js/conhecimento-dados.js`, `js/situacoes-dados.js`, `js/apoio-dados.js`, `js/comunicador-dados.js`, `js/simbolos.js`), que **o navegador e o servidor usam igualmente**: a API valida os ids e as regras com os mesmos arquivos.

## O que foi ampliado

- **Biblioteca** (`biblioteca.html`, sem criar outra): filtro por **formato** (vídeo, documentário, entrevista, palestra, podcast, cartilha, e-book, guia, pesquisa, lei, artigo, site), miniatura dos vídeos do YouTube (gerada a partir do próprio link) e campo de formato no cadastro de materiais (`resources.meta_format`). Sem formato informado, ele é deduzido do tipo e do link (`js/biblioteca-formatos.js`).
- **Mundo TEA**: 4 desafios novos (consulta médica, festa da turma, feriado diferente, quando alguém precisa de espaço) e 2 histórias novas (ônibus lotado, colega nova no trabalho), com os personagens existentes. Há 4 medalhas novas (Quatro cantos, Cotidiano em cena, Novas histórias, Tudo explorado) e, no fim de cada atividade, uma área **"Para saber mais"** com materiais reais da Biblioteca. As medalhas antigas continuam valendo para o **conjunto original** de atividades: acrescentar conteúdo não tira de ninguém uma medalha já conquistada. Os pontos máximos passaram de 480 para 720.
- **Conect IA**: veja abaixo.
- **Busca global** (`topnav.js`): também encontra temas, situações e seções de Famílias e Educadores.
- **Meu espaço**: Favoritos e Histórico mostram os conteúdos favoritados e abertos, com "continuar" e "Limpar este histórico".
- **Central de ferramentas e Ajuda**: atalhos e perguntas sobre as páginas novas.

## Conect IA com os conteúdos do site

`backend/src/services/conteudoContexto.js`:

1. **Sugere** até 3 temas ou situações ligados à pergunta. Exige palavra do título ou das palavras-chave, para não sugerir nada em conversa genérica.
2. Entrega à IA o resumo e os pontos principais desses conteúdos, numa seção "CONTEÚDOS DO CONECT TEA".
3. Depois da resposta, **só viram link os conteúdos que foram entregues E citados pelo título exato**, a mesma regra dos materiais da Biblioteca. Títulos de uma palavra só contam entre aspas ou em negrito.
4. Os citados são guardados em `messages.sources` junto com os ids da Biblioteca (`12,48,k:autonomia,s:sobrecarga-sensorial`) e continuam aparecendo ao reabrir a conversa. No chat, eles aparecem como "Do Conect TEA". O navegador só aceita links para `conhecimento.html#…` e `situacoes.html#…`.

A instrução do sistema agora proíbe **dizer que consultou fontes que não foram entregues**, pede para avisar que **não substitui profissionais** quando o assunto é saúde, terapias, escola ou direitos, e descreve as ferramentas novas (Comunicador, Minha Rotina, Central de Conhecimento, Situações, Famílias e Educadores, Mundo TEA).

## API

Todas as rotas exigem login (`401` sem token), validam a entrada no servidor e só leem ou alteram dados da própria conta.

| Método | Rota | Corpo | Resposta |
| --- | --- | --- | --- |
| GET | `/api/conteudos/status` | — | `{ available }` (`false` antes da migração 014) |
| GET | `/api/conteudos` | — | `{ available, itens: [{ tipo, ref, favorito, visitas, concluido, ultimoEm, … }] }` |
| POST | `/api/conteudos/:tipo/:ref/visita` | — | registro atualizado (`tipo` = `conhecimento`, `situacao` ou `apoio`; id inexistente → `404`) |
| PUT | `/api/conteudos/:tipo/:ref` | `{ favorito?: bool, concluido?: bool }` | registro atualizado (`400` se não for booleano) |
| DELETE | `/api/conteudos/historico` | — | `204`: apaga visitas e "lido" e **mantém os favoritos** |
| GET | `/api/comunicador` | — | `{ available, limites, cartoes, preferencias }` |
| POST | `/api/comunicador/cartoes` | `{ texto, categoria, simbolo?, imagem? }` | `201` com o cartão (até 80 cartões, texto até 80 caracteres sem `<` e `>`, imagem PNG, JPEG ou WEBP de até ~110 KB) |
| PUT | `/api/comunicador/cartoes/:id` | campos a alterar | cartão (`404` se for de outra conta) |
| DELETE | `/api/comunicador/cartoes/:id` | — | `204`, e o cartão sai das frases guardadas |
| PUT | `/api/comunicador/cartoes/ordem` | `{ categoria, ids }` (todos os da categoria) | estado completo |
| PUT | `/api/comunicador/preferencias` | `{ escondidos?, frases?, velocidade? }` | estado completo (frases só com cartões prontos ou da própria conta) |

Antes da migração 014, as páginas funcionam normalmente e só não salvam. As rotas de escrita respondem `503` com uma mensagem clara.

Limites de uso: 120 alterações por minuto e por conta, em cada grupo de rotas.

## Banco de dados — migração 014

`backend/database/migracoes/014-fase2-conteudos-comunicador.sql` (idempotente; desfazer com `014-fase2-conteudos-comunicador-desfazer.sql`):

| Tabela/coluna | Conteúdo |
| --- | --- |
| `user_content` | favorito, visitas, "lido" e datas por pessoa e conteúdo (`kind`, `ref`) |
| `communicator_cards` | cartões próprios: categoria, texto, símbolo **ou** imagem reduzida no navegador, posição |
| `communicator_prefs` | cartões prontos escondidos, frases guardadas, velocidade da voz |
| `resources.meta_format` | formato do material da Biblioteca |

Todas as tabelas têm `ON DELETE CASCADE` para `users`: **excluir a conta apaga tudo**. **"Meus dados"** (`GET /api/users/me/export`) inclui `conteudos_favoritos_e_progresso`, `comunicador_cartoes` e `comunicador_preferencias`. Nenhum dado sensível novo é pedido. O Comunicador guarda só o que a pessoa escreveu ou escolheu.

`schema.sql` e `banco-completo*.sql` (`npm run db:gerar`) já incluem a migração. **Em produção, ela ainda não foi aplicada**: foi aplicada somente no banco temporário de teste.

## Testes

- `backend/tests/conteudos.test.js` (no `npm test` e no CI, que agora aplica a migração 014), em duas partes:
  - **Dados:** 15 temas completos; 12 situações com as 7 partes; Famílias e Educadores e o FAQ; **todas as fontes existem no catálogo e têm link**; os relacionados apontam para o que existe; os símbolos do Comunicador existem; as novas atividades do Mundo TEA são válidas; **as medalhas antigas são preservadas**; os materiais recomendados existem; a sugestão e a citação honesta da IA funcionam.
  - **API:** login obrigatório; visita, favorito, "lido" e limpar histórico; validação (`400`/`404`); isolamento entre contas; CRUD, reordenação e frases do Comunicador; outra conta não vê, não edita nem apaga (`404`); exportação; formato da Biblioteca (incluindo a regressão "metadados não podem se perder depois de consultar as opções"); a Conect IA cita conteúdo do site só quando ele foi entregue e citado, e o link continua ao reabrir a conversa.
  - Tudo o que o teste cria é apagado no final.
- `backend/scripts/verificar-paginas.js`: inclui as 4 páginas novas e as novas atividades do Mundo TEA, em computador, tablet e celular.
