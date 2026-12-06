# 23 · Auditoria final do TCC: diagnóstico, pendências e plano de ação

Data: **06/12/2026**. Branch: `feature/mundo-tea` (commit `8c49112` + alterações locais ainda não commitadas). Produção: `main` = `origin/main` = `c48fab1` (versão 2.0, 01/12/2026).

Esta auditoria cruzou **o código**, **a documentação do repositório** e **os materiais acadêmicos** que estão fora do repositório: artigo/relatório final, slides, roteiro de fala, dossiê e registro da pesquisa. Nenhum dado da pesquisa foi alterado, nenhum resultado foi inventado e nada foi publicado.

Documentos da auditoria:

| Documento | Conteúdo |
|---|---|
| **23 (este)** | Diagnóstico, problemas por prioridade, informações a confirmar, riscos, plano de ação, checklist e registro de alterações |
| [24 · Inventário e tecnologias](24-inventario-e-tecnologias.md) | Todas as funcionalidades, com situação, onde estão e como foram testadas; tecnologias do produto × ferramentas de desenvolvimento |
| [25 · Apresentação à banca](25-apresentacao-banca.md) | Ordem da apresentação, demonstração ao vivo, plano B e perguntas prováveis com respostas baseadas no sistema real |
| [26 · Evidências e entregáveis](26-evidencias-e-entregaveis.md) | O que já existe como evidência, o que falta, estrutura de pastas sugerida e lista final de entregáveis |

Convenção: **PENDENTE DE CONFIRMAÇÃO** significa que depende de uma informação que só o autor tem; nada foi suposto.

---

## Decisão do autor (06/12/2026) e revisão dos materiais

O autor decidiu apresentar a **versão completa** (branch `feature/mundo-tea`, com todos os módulos novos), e não a 2.0. Com isso:

- **C2 está decidido:** opção B. A publicação (commit, push, backup, migrações 012–014 e merge, seguindo `docs/21-publicacao.md`) continua dependendo de autorização explícita e **não foi feita**.
- **Materiais revisados** em `Documents/TCC-Conect-TEA-revisao/` (fora do repositório; os originais em Downloads não foram alterados):
  - Artigo, roteiro e dossiê, cada um em duas cópias: `*_REVISADO_com_alteracoes.docx` (controle de alterações e comentários) e `*_REVISADO_limpo.docx` (alterações aceitas, para leitura).
  - `Slides_alteracoes_para_o_Canva.md`, com a lista do que mudar em cada slide.
  - `00-LEIA-ME.md`, com o resumo e o que depende do autor.
- **Itens resolvidos nos textos revisados:** C3 (sons ambientes retirados), A2 (objetivos do roteiro iguais aos do artigo), A4 (simulador 18/216), A5 (dossiê sem "100% funcional" e com o registro dos testes), M3 (TiDB citado) e C1 (credenciais removidas da cópia revisada do dossiê; **a troca de senha continua com o autor**).
- **Confirmações do autor (06/12/2026), já aplicadas aos materiais revisados:** ano de entrega **2026** (A7 resolvido); grafia **Cândido**, com acento, para o orientador e o coorientador (M7 resolvido); o **Figma** foi usado, como ferramenta de planejamento visual e não como tecnologia do sistema; tempo máximo de **10 minutos** (o roteiro foi reduzido para 9:40); **139 participantes** na pesquisa.
- **Continuam PENDENTES:** A1 (139 foi mantido, mas a divergência com os percentuais, que fecham com 140 e 138, está marcada como **PENDENTE DE CONFERÊNCIA** até a planilha original ser conferida; nenhum percentual foi alterado); A3 (formulário de avaliação: o autor ainda vai confirmar se houve respostas, e os textos não afirmam avaliação com usuários); limite de palavras do artigo (não há documento da escola na máquina que o defina); A6; A8 (migrações 007–011 na produção); a publicação; as capturas novas.

## 1. Diagnóstico geral

**O sistema está tecnicamente sólido e bem testado.** São 35 páginas, uma API com 100 endpoints, 27 tabelas e 30 chaves estrangeiras. Os 217 testes automatizados passaram hoje. A bateria rodou 5 vezes: 4 vezes 217/217 e 1 vez 216/217, com uma falha intermitente (item M1). As 138 verificações de página e as 126 verificações de fluxo pelo navegador não acusaram nenhum problema. As saídas estão em `docs/evidencias/2026-12-06-*.txt`.

**O ponto fraco não é o código, é a coerência entre três "versões" do projeto:**

| | O que descreve | Situação |
|---|---|---|
| **Textos acadêmicos** (artigo = relatório final, slides, roteiro, dossiê; 01 a 03/12) | a versão 2.0: Biblioteca, Conect IA, Ferramentas, Conforto | Escritos sobre a produção |
| **Produção** (`main`, no ar) | versão 2.0 | O que a banca vê no endereço público |
| **Branch `feature/mundo-tea`** (05/12) | 2.0 + Mundo TEA, Minha Rotina, Comunicador visual, Central de Conhecimento, Situações, Famílias e Educadores e a nova identidade "Acolhida" | Testada localmente; **não publicada** e **não citada em nenhum texto acadêmico** |

Há ainda problemas que **dependem do autor** e que não podem ser resolvidos no código: credenciais reais no dossiê, números da pesquisa com denominadores diferentes, objetivos específicos divergentes entre artigo e slides, e afirmações do artigo que o sistema não sustenta.

---

## 2. Problemas encontrados, por prioridade

### CRÍTICA (resolver antes de entregar ou apresentar)

| # | Problema | Evidência | Ação recomendada | Quem |
|---|---|---|---|---|
| C1 | **O dossiê contém o login e a senha reais da conta administradora principal** (o e-mail pessoal do autor), em texto aberto, além de uma conta de teste da produção com senha. | `Dossie_Conect_TEA.docx` e o PDF mais recente do dossiê (pasta Downloads). A senha **não** é repetida neste documento. | 1) Trocar a senha dessa conta de administrador. 2) Criar uma conta **só para a banca**, de papel limitado se possível, e senha que possa ser trocada depois da apresentação. 3) Remover a senha do dossiê antes de entregá-lo. | Autor |
| C2 | **Decidir qual versão será apresentada.** Os textos descrevem a 2.0 (produção). A branch tem 6 módulos novos que estão fora dos textos e fora da produção. | Seção 1; `docs/24` | **Opção A**, mais segura: apresentar a 2.0 e citar os módulos novos como "trabalhos em andamento / próximos passos". **Opção B:** publicar a branch (roteiro em `docs/21-publicacao.md`, com backup e migrações 012–014) e depois atualizar artigo, slides e roteiro. Não misturar: demonstrar ao vivo algo que o artigo não descreve gera perguntas sem texto de apoio. | Autor |
| C3 | **O artigo descreve "sons ambientes" como ferramenta, mas ela não existe.** O card da página inicial pública mostra seis nomes (Chuva, Ondas do mar...) que são **apenas rótulos**, sem nenhum áudio, e não há ferramenta de sons na área logada, nem na produção nem na branch. | Artigo, seção do produto e RF07 do Apêndice; `frontend/index.html` (card "Sons ambientes") e `frontend/js/inline/index.js` (só monta os rótulos) | Retirar "sons ambientes" do artigo, do RF correspondente e do roteiro. No site: retirar o card da página inicial, ou deixá-lo explicitamente como "em breve" (decisão do autor; não alterado nesta auditoria). | Autor |

### ALTA

| # | Problema | Evidência | Ação recomendada |
|---|---|---|---|
| A1 | **Números da pesquisa com denominadores inconsistentes.** O texto diz n = 139. As perguntas 2, 5 e 6 só fecham com **140** respostas (por exemplo, 83,6% = 117/140), e a pergunta 4 fecha com **138** (58% = 80/138). O roteiro já desconfiava de 83,6%, 58% e 36,4%. | Cálculo sobre os percentuais do artigo (seção 3 deste documento) | **PENDENTE DE CONFIRMAÇÃO** na planilha do Google Forms: total exato, se houve respostas excluídas e quantas responderam cada pergunta. Se o n real for 140 (ou se houve pergunta não obrigatória), registrar isso no texto. A margem de erro de 8,3 p.p. vale para 139 e para 140. |
| A2 | **Objetivos específicos diferentes:** 6 no artigo e 5 nos slides e no roteiro. | Artigo × slides/roteiro | Unificar: o slide deve repetir exatamente os objetivos do artigo. |
| A3 | **Objetivo "testar a plataforma com familiares e profissionais" não foi cumprido**, e o próprio artigo diz que os testes de usabilidade não foram feitos. Já o dossiê diz que o formulário de avaliação foi "aplicado a usuários". | Artigo (limitações) × dossiê | **PENDENTE DE CONFIRMAÇÃO:** o formulário de avaliação recebeu respostas? Quantas? Se não recebeu, corrigir o dossiê e apresentar o objetivo como **parcialmente atingido** (testes técnicos sim; testes com o público não). Se recebeu, os dados precisam entrar no artigo, sem inventar números. |
| A4 | **O simulador está subdimensionado no artigo:** o texto fala em "6 cenários e 72 respostas"; o código **da produção** e da branch tem **18 cenários e 216 respostas**. | `frontend/js/scenarios.js`, `scenarios-mais.js` e `scenarios-mais2.js` (6 cenários cada, 12 respostas por cenário), contados em `main` e na branch | Corrigir o artigo e o roteiro para 18 cenários e 216 respostas, ou explicar que o texto se refere ao conjunto inicial. |
| A5 | **Afirmações exageradas no dossiê:** "100% funcional em produção" e "testes técnicos sem registro". O repositório tem integração contínua, 217 testes, `docs/07`, `docs/20` e saídas em `docs/evidencias/`. | Dossiê × repositório | Trocar por afirmações verificáveis, por exemplo: "217 testes automatizados aprovados em 06/12/2026; e-mails e IA real dependem de configuração externa". |
| A6 | **Uma conta de demonstração antiga, com senha, está num README histórico** já enviado ao GitHub (`docs/historico/README-versao-completa-original.md`, domínio `conecttea.com`). | Arquivo citado | **PENDENTE DE CONFIRMAÇÃO:** essa conta existe na produção? Se existir, trocar a senha ou excluí-la. O arquivo foi preservado como histórico e não foi alterado. |
| A7 | **Data e ano divergentes:** a capa dos slides diz **2025**; o artigo tem datas de acesso de ago. a nov. de **2026**, mas diz que as fontes foram "consultadas principalmente em 2025". | Slides × artigo | **PENDENTE DE CONFIRMAÇÃO:** o ano correto da entrega. Depois, uniformizar a capa, o texto e as datas de acesso. |
| A8 | **Migrações 007–011 no banco de produção:** não há registro de que foram aplicadas, e o `docs/11` ainda dizia "ainda não houve deploy". | `docs/20` §5, `docs/21` | **PENDENTE DE CONFIRMAÇÃO:** foram aplicadas? (Pode ser verificado por você com `backend/database/migracoes/verificar-007-011.sql`, só leitura.) Nenhuma consulta foi feita na produção nesta auditoria. |

### MÉDIA

| # | Problema | Situação |
|---|---|---|
| M1 | Teste intermitente: `ia.test.js` › "modelo sobrecarregado" falhou 1 vez em 5 (3 chamadas ao Gemini simulado em vez de 2). Causa provável: os arquivos de teste rodam em paralelo e dividem o mesmo simulador, então uma chamada de outro arquivo cai entre `limpar()` e `lista()`. | **Registrado, não corrigido.** Correção sugerida: filtrar as chamadas do simulador por um marcador da própria mensagem, ou rodar `node --test --test-concurrency=1`. |
| M2 | Slides com o ícone do **Netlify**, mas a hospedagem é o **Vercel**; os slides também não mostram Node.js, Express, TiDB e Gemini (o roteiro já aponta isso). | Ajustar o slide de tecnologias. |
| M3 | Banco: o artigo diz "MySQL"; a produção usa **TiDB Cloud** (compatível com MySQL). | Citar "MySQL (local) e TiDB Cloud, compatível com MySQL (produção)". |
| M4 | Documentação do repositório desatualizada: 41/80/110/152 testes, 107 materiais, 9 temas, 10/21 tabelas, 42/64 endpoints, 29 páginas, Node 18+. | **Corrigido** (ver §7). |
| M5 | `docs/04` e `docs/05` não tinham as tabelas e rotas das migrações 012–014 (6 tabelas, 7 FKs, 26 rotas) nem a rota `POST /api/ai/chat`. | **Corrigido**, conferido contra o banco de teste e as rotas. |
| M6 | As capturas de `docs/screenshots/atual/` são de 23/11, anteriores à nova identidade (Fase 3) e aos módulos novos. | Gerar capturas novas **depois** de decidir a versão (C2); roteiro em `docs/26`. |
| M7 | Grafia do coorientador: "Candido" nos slides e "Cândido" no artigo. | **PENDENTE DE CONFIRMAÇÃO** da grafia oficial. |
| M8 | Versões duplicadas do artigo em Downloads: `Artigo_Final_Conect_TEA.pdf` e as cópias (1) a (4), mais `RELATÓRIO FINAL - Conect Tea.pdf`. O RELATÓRIO FINAL e a cópia (4) têm o **mesmo texto** (só quebras de linha diferem). Também há duas cópias idênticas do modelo do dossiê. | Sugestão de organização em `docs/26` §4. Nada foi apagado ou movido. |
| M9 | Os documentos de módulo `docs/16` (Mundo TEA) e `docs/17` (Minha Rotina) citam o "menu lateral"; desde a Fase 3 o menu é a barra superior em grupos (`docs/19`). | Detalhe de texto; pode ficar para depois da decisão C2. |

### BAIXA

| # | Problema | Situação |
|---|---|---|
| B1 | Paleta do artigo (#3767B5, #467DD8, #649EE0, #A4C5EB) não aparece no CSS de nenhuma das versões: a produção usa `--brand: #1F5FE0`; a branch, `#2457D6` e cores por módulo. | Descrever no artigo a paleta como "azuis de confiança", ou atualizar os códigos. **PENDENTE:** a paleta do artigo foi a do protótipo/Figma? |
| B2 | Licença do código não definida (README). | Decisão do autor. |
| B3 | `docs/historico/` tem 8 READMEs antigos e CSS antigo. | Mantidos como registro, já indicados no índice. |
| B4 | O `docs/00` responde a um parecer antigo com números de 01/12. | Mantido como registro, com nota de atualização no topo. |

---

## 3. Conferência dos números da pesquisa (sem alterar os dados)

Percentuais **como estão no artigo**, divididos pelos possíveis totais:

| Pergunta | Percentuais do artigo | Com n = 139 | Com n = 140 | Com n = 138 |
|---|---|---|---|---|
| P2 | 37,1 / 33,6 / 18,6 / 10,7 | não fecha (52/139 = 37,4) | **fecha**: 52 / 47 / 26 / 15 | não fecha |
| P4 | 58 / 23,9 / 17,4 | não fecha | não fecha | **fecha**: 80 / 33 / 24 (+1 "oportunidades") |
| P5 | 83,6 / 15,7 / 0 | não fecha | **fecha**: 117 / 22 / 0 | não fecha |
| P6 | 36,4 / 25 / 20 / 18,6 | não fecha | **fecha**: 51 / 35 / 28 / 26 | não fecha |

Conclusão: **o texto precisa ser conferido com a planilha original** (A1). O artigo não deve ser alterado sem essa conferência. A margem de erro (8,3 p.p., 95%) está correta para 139 ou 140.

---

## 4. Coerência acadêmica (tema → resultados)

| Elemento | Situação | Observação |
|---|---|---|
| Tema e título | Coerentes | "Plataforma digital de apoio na interação social e inclusão de pessoas com autismo" corresponde ao produto. |
| Problema e justificativa | Coerentes | Sustentados pela pesquisa (P4: comunicação; P5: pouco preparo). |
| Objetivo geral | Atingido | Plataforma desenvolvida e publicada. |
| Objetivos específicos | **Parcialmente atingidos** | Biblioteca, IA, ferramentas e acessibilidade: atingidos. "Comunicação alternativa": atingido **só na branch** (Comunicador visual, não publicado; na 2.0 existem os cartões de comunicação da Central de ferramentas). "Testar com familiares e profissionais": **não atingido** (A3). |
| Fundamentação teórica | Sem problema aparente | 21 referências. Checar a formatação ABNT e as datas de acesso (A7). |
| Metodologia | Coerente | Quali-quanti, exploratória, questionário. A metodologia de desenvolvimento (Kanban, Git, testes, CI) pode ser citada com evidência (`docs/06`, histórico do Git, `docs/07`). |
| Desenvolvimento | Correto, com ajustes | Corrigir A4 (simulador), C3 (sons) e M3 (TiDB). |
| Resultados | **Precisa de evidência explícita** | Resultados técnicos têm evidência (testes, capturas, código). Não há resultados de uso com o público (A3): dizer isso claramente, como o artigo já faz. |
| Considerações finais | Coerentes se A3 for assumido | Recomenda-se listar como trabalhos futuros: teste com usuários, revisão de conteúdo por profissional, auditoria WCAG formal e os módulos da branch (se a opção A de C2 for escolhida). |

---

## 5. Informações que dependem do autor (PENDENTE DE CONFIRMAÇÃO)

1. Total exato de respostas do questionário e respostas por pergunta (A1).
2. Se o formulário de avaliação recebeu respostas, e quantas (A3).
3. Ano oficial da entrega e da apresentação (A7).
4. Versão a apresentar: 2.0 ou branch publicada (C2).
5. Se as migrações 007–011 já foram aplicadas na produção (A8).
6. Se a conta antiga de `docs/historico/README-versao-completa-original.md` existe na produção (A6).
7. Grafia do nome do coorientador (M7).
8. Origem da paleta citada no artigo (B1).
9. Data, duração e formato da banca (presencial/online, projetor, internet disponível). Afeta o plano de demonstração em `docs/25`.
10. Qual arquivo é a versão oficial entregue do artigo: o `.docx` ou o `RELATÓRIO FINAL` em PDF. Os dois têm o mesmo conteúdo base, mas o `.docx` deve ser a fonte das próximas correções.
11. Links acadêmicos (Trello, Forms, Google Doc, Canva): continuam acessíveis para a banca? Não foram abertos nesta auditoria.

---

## 6. Riscos

| Risco | Prob. | Impacto | Mitigação |
|---|---|---|---|
| Credenciais do dossiê usadas por terceiros (C1) | Média | Alto | Trocar a senha já; conta da banca separada. |
| Banca perguntar por algo do artigo que não existe (sons) ou com número diferente (simulador) | Alta | Médio | Corrigir C3 e A4 antes de entregar. |
| Banca perguntar sobre o teste com usuários | Alta | Médio | Resposta honesta preparada (`docs/25`): não foi feito; testes técnicos sim; é o próximo passo. |
| Questionamento dos percentuais (139 × 140) | Média | Médio | Conferir a planilha (A1) e levar o total correto. |
| Internet, Vercel, TiDB ou cota do Gemini falharem na hora | Média | Alto | Plano B em `docs/25`: modo demonstração local + capturas + vídeo curto gravado antes. |
| IA responder algo inadequado ao vivo | Baixa | Médio | Usar perguntas já testadas; mostrar as regras (não diagnostica, não prescreve). |
| Publicar a branch perto da banca e algo quebrar | Média | Alto | Se escolher a opção B, publicar com antecedência e seguir `docs/21` (backup testado e rollback). |

---

## 7. Registro das alterações feitas nesta auditoria (06/12/2026)

Somente documentação e evidências, **sem mudança de comportamento do sistema**. Nada foi commitado.

| Arquivo | Alteração | Por quê |
|---|---|---|
| `docs/04-banco-de-dados.md` | + 6 tabelas (`mundo_tea_progress`, `routines`, `routine_steps`, `user_content`, `communicator_cards`, `communicator_prefs`), + 7 relações no diagrama e na tabela de FKs, + coluna `resources.meta_format`, totais 27 tabelas / 30 FKs. As anotações feitas à mão foram preservadas. | Faltavam as migrações 012–014. Conferido com `scripts/gerar-docs-tecnicos.js` contra o banco **de teste** local. |
| `docs/05-api.md` | + seções Mundo TEA, Minha Rotina, Conteúdos e Comunicador (26 rotas), + `POST /api/ai/chat`, total 100 endpoints, limites e número de testes atualizados. | Conferido rota a rota contra `backend/src/routes/`: 99 rotas + `/api/health`. |
| `docs/evidencias/2026-12-06-testes-api.txt` | Novo: saída real de `npm test` (217/217), com a falha intermitente registrada no cabeçalho. | Evidência de testes com data. |
| `docs/evidencias/2026-12-06-verificar-paginas.txt` | Novo: 138 verificações, 0 problemas. Caminho local substituído. | Evidência. |
| `docs/evidencias/2026-12-06-fluxos-navegador.txt` | Novo: 126 verificações de fluxo aprovadas. | Evidência. |
| `docs/03-arquitetura.md` | Diagrama: 27 tabelas, TiDB Cloud e Resend. | Diagrama citava 21 tabelas. |
| `docs/00`, `01`, `02`, `07`, `09`, `11` | Nota "Atualização 06/12/2026" com os números atuais. O texto antigo foi mantido como histórico. No `09`: Node 22, 393 materiais e comando `copy` corrigido. No `02`: requisitos RF16–RF21 dos módulos novos e situação do RF03. | Números desatualizados e contraditórios entre si. |
| `README.md` | Contagem de testes, páginas e tabelas atualizada; módulos da branch listados. | Idem. |
| `docs/README.md` | Índice com 23–26 e evidências. | Navegação. |
| `docs/23` a `docs/26` | Novos. | Pedido desta auditoria. |

**Não alterado de propósito:** os arquivos acadêmicos (Downloads), `docs/historico/`, código do sistema, banco de produção, Vercel, TiDB e `main`.

---

## 8. Plano de ação (ordem sugerida)

| Ordem | Ação | Prioridade | Quem |
|---|---|---|---|
| 1 | Trocar a senha do administrador principal e criar a conta da banca (C1) | CRÍTICA | Autor |
| 2 | Decidir a versão a apresentar (C2) | CRÍTICA | Autor |
| 3 | Corrigir no artigo/roteiro: sons ambientes (C3), simulador 18/216 (A4), TiDB (M3) | CRÍTICA/ALTA | Autor |
| 4 | Conferir a planilha do Forms e ajustar n e percentuais (A1) | ALTA | Autor |
| 5 | Unificar objetivos específicos no artigo e nos slides (A2) e assumir o status do objetivo de teste (A3) | ALTA | Autor |
| 6 | Corrigir o dossiê: credenciais, "100% funcional", "sem registro" (C1, A5) | ALTA | Autor |
| 7 | Ano/capa (A7), Netlify → Vercel (M2), grafia (M7) | ALTA/MÉDIA | Autor |
| 8 | Se escolher a opção B: autorizar o commit das alterações locais, seguir `docs/21` (backup, migrações 012–014, merge) | ALTA | Autor + Claude, com autorização |
| 9 | Gerar capturas atualizadas da versão escolhida e organizar evidências (`docs/26`) | MÉDIA | Autor + Claude |
| 10 | Gravar um vídeo curto de demonstração (plano B) | MÉDIA | Autor |
| 11 | Ensaiar com o roteiro de `docs/25`, cronometrando | MÉDIA | Autor |
| 12 | Corrigir o teste intermitente (M1) e o texto do menu nos docs 16/17 (M9) | BAIXA | Claude, com autorização |

---

## 9. Checklist de conclusão

**Sistema**
- [x] Testes automatizados aprovados em ambiente local de teste (217/217, 06/12/2026)
- [x] Verificação de páginas (138/138) e fluxos (126/126)
- [x] Documentação técnica de banco e API conferida contra o código
- [ ] Versão a apresentar decidida (C2)
- [ ] Se for a branch: publicada com backup, migrações e verificação pós-publicação (`docs/21`)
- [ ] IA real testada no endereço público (último teste real registrado: 22/11/2026, `docs/11`)
- [ ] Conta da banca criada; senha do admin principal trocada

**Textos acadêmicos**
- [ ] Percentuais e n conferidos com a planilha
- [ ] Objetivos iguais no artigo e nos slides
- [ ] "Sons ambientes" retirado; simulador 18/216; TiDB citado
- [ ] Ano e capa uniformizados
- [ ] Dossiê sem credenciais e sem afirmações não verificáveis
- [ ] Referências em ABNT com datas de acesso coerentes

**Apresentação**
- [ ] Slides atualizados (Vercel, tecnologias, objetivos)
- [ ] Roteiro de demonstração ensaiado (`docs/25`)
- [ ] Plano B pronto: modo demonstração local, capturas e vídeo
- [ ] Links testados no dia (site, GitHub, Forms, Trello)
