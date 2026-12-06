# 7. Testes e qualidade

> **Situação em 06/12/2026 (branch `feature/mundo-tea`): 217 testes em 12 arquivos, 217 aprovados**, 138 verificações de página (35 páginas × computador/tablet/celular) e 126 verificações de fluxo pela tela, todas aprovadas, em banco MySQL local de teste e Gemini simulado. Saídas em [`evidencias/2026-12-06-testes-api.txt`](evidencias/2026-12-06-testes-api.txt), [`evidencias/2026-12-06-verificar-paginas.txt`](evidencias/2026-12-06-verificar-paginas.txt) e [`evidencias/2026-12-06-fluxos-navegador.txt`](evidencias/2026-12-06-fluxos-navegador.txt). Em 5 execuções seguidas houve **1 falha intermitente** (`ia.test.js`, "modelo sobrecarregado": 3 chamadas ao simulador em vez de 2, provavelmente por arquivos de teste rodando em paralelo). Está registrada em [23](23-auditoria-tcc.md) (M1). As seções abaixo (41, 80, 110 e 152 testes) são o registro de cada etapa.

## 7.1 Estratégia
| Nível | O que cobre | Como |
|---|---|---|
| Automatizado de API (41 testes) | autenticação, recursos, favoritos, histórico, chat, ferramentas, perfil, permissões | `npm test` em `backend/` |
| Responsividade | rolagem horizontal em 10 telas × 3 larguras (360, 768, 1920 px) | `docs/evidencias/verificar-responsividade.py` |
| Fluxo de interface (navegador real) | login → início → biblioteca → favoritar → material → chat → histórico → perfil, sem erros de JavaScript | executado em Chromium automatizado contra a API + MariaDB |
| Manual | usabilidade, acessibilidade, conteúdo | checklist 7.4 |
| Integração contínua | roda os testes a cada push | `.github/workflows/testes.yml` |

## 7.2 Resultado da última execução
**41 testes · 8 suítes · 41 aprovados · 0 falhas** (~1 s). Relatório completo: [`evidencias/testes-api.txt`](evidencias/testes-api.txt).

| Suíte | Testes | Exemplos |
|---|---|---|
| Infraestrutura | 3 | health, 404 em JSON, status da IA |
| Autenticação | 9 | cadastro, e-mail duplicado (409), senha curta (400), login, 401, token inválido, **hash nunca vaza** |
| Biblioteca | 8 | ≥100 materiais, filtros por tema/formato, busca, 9 temas, contador de views, 404 |
| Favoritos e histórico | 4 | favoritar/desfavoritar, histórico, **isolamento entre usuários** |
| Chat com IA | 6 | criar, enviar, validar vazio, renomear, **outro usuário não acessa**, excluir |
| Ferramentas | 3 | ciclo de lembrete e de checklist; exige login |
| Perfil e preferências | 3 | preferências de acessibilidade, perfil, troca de senha exige senha atual |
| Perfis de acesso | 5 | usuário comum 403, sem login 401, profissional edita mas não exclui, admin exclui, painel admin |

## 7.3 Como executar
```bash
# 1) banco criado com backend/database/banco-completo.sql  (contas de teste incluídas)
# 2) variáveis DB_* e JWT_SECRET definidas (backend/.env)
npm install        # na RAIZ do projeto
npm run gemini:simulado   # terminal 1 (IA simulada, sem chave)
npm start          # terminal 2 (API com GEMINI_API_BASE=http://127.0.0.1:3399/v1beta e GEMINI_API_KEY=chave-de-teste)
npm test           # terminal 3  (TEST_API_URL opcional; só aceita localhost)
```

> **Bateria completa várias vezes seguidas (atualizado em 05/12/2026):** suba a API do terminal 2 com `SOMENTE_BANCO_LOCAL=true LIMITES_TESTE_LOCAL=true`. Isso multiplica por 100 **só os tetos por IP** (login 30/15 min, cadastro, recuperação) e **só para 127.0.0.1**; não vale em produção, no Vercel, com `TRUST_PROXY` definido ou sem a trava de banco local (teste automático em `seguranca.test.js`). Os limites **por conta** (5 senhas erradas, IA, exportação, escrita) continuam iguais; por isso os testes que mais usam esses limites (IA, Mundo TEA, Minha Rotina, Conteúdos, regra de senha) criam **contas temporárias** `@teste.local` e as excluem ao final; todas as contas criadas pelos testes são excluídas (o banco de teste não cresce). Resultado em 05/12/2026: **210/210 aprovados, 0 pulados, 5 execuções seguidas**. A CI (`.github/workflows/testes.yml`) já usa essas variáveis.

## 7.3b Atualização (23/11/2026)
O conjunto automatizado cresceu para **80 testes em 4 arquivos** (`backend/tests/`: `api.test.js`, `dashboard.test.js`, `care.test.js`, `me.test.js`), todos aprovados em um banco de teste isolado criado com o instalador atual (`banco-completo.sql`: 19 tabelas, 393 materiais, 15 temas). Os testes novos cobrem Meu plano na conta, pessoa de confiança do Modo crise (sem enviar e-mail), Primeiros passos, preferências de leitura, Minha evolução, conquistas, Opinião e a área administrativa. Rode com `npm test` na pasta `backend` (veja o README da raiz). Os resultados das seções 7.2 e do arquivo de evidências acima são os da primeira versão e foram mantidos como registro histórico.

## 7.3c Atualização (01/12/2026)
**110 testes em 6 arquivos, 110 aprovados** em banco de teste isolado (MySQL 8.0.46) criado com o instalador atual (20 tabelas, 393 materiais, 15 temas). Novos: `seguranca.test.js` (recuperação de senha, regra de senha, sessões encerradas após trocar a senha, rascunhos, permissões de profissionais, foto de perfil, CSP e CORS) e `ia.test.js` (chat contra o Gemini simulado: materiais reais da Biblioteca, contexto, regenerar, histórico manipulado, troca para o modelo de reserva, chave inválida).
Além da API: `npm run verificar:paginas` (29 páginas × computador/tablet/celular no Chrome: erros de JS, CSP, chamadas com erro, rolagem horizontal) e `npm run testar:fluxos` (cadastro, login, troca de senha, chat, avaliação 👍/👎, Minhas publicações, temas, catálogo sob demanda, topo no celular, permissões e modo demonstração pela tela).

`backend/tests/producao.test.js` não precisa da API nem do banco: em processos separados, confere que com `NODE_ENV=production` **ou** no Vercel (mesmo sem `NODE_ENV`) a chave JWT curta ou de exemplo é recusada, as contas `@conecttea.local` não entram e `RESEND_API_URL` não desvia e-mails. Rode a suíte no **Node 22**, a versão oficial do projeto (`engines` e CI).

`backend/tests/v2.test.js` (Conect TEA 2.0) cobre: metadados da Biblioteca (migração 010), rascunhos e "Minhas publicações" (o profissional só vê os próprios, mesmo pedindo outro escopo), administração de temas (tema com materiais não é removido) e a avaliação das respostas da IA (migração 011: só a dona da conversa avalia, motivo de lista fechada, resumo do admin sem texto das conversas, exportação dos dados e conversa apagada).

## 7.4 Checklist de testes manuais (a executar antes da apresentação)
- [ ] Cadastro com e-mail novo → cai no Início já logado.
- [ ] Login errado mostra mensagem clara (sem recarregar a página).
- [ ] Biblioteca: combinar tema + formato + busca; "Limpar filtros" restaura.
- [ ] Abrir um vídeo: player aparece; botão "Assistir no YouTube" abre a fonte.
- [ ] Abrir um livro/PDF/cartilha pelo card: abre direto na fonte oficial.
- [ ] Favoritar na Biblioteca → aparece em Favoritos → desfavoritar.
- [ ] Chat: enviar pergunta, ver materiais relacionados, copiar, regenerar, renomear e excluir conversa.
- [ ] Ferramentas: respiração, modo crise, checklist e lembrete (criar/concluir/excluir).
- [ ] Preferências: tema escuro, fonte grande, reduzir movimento — persistem após recarregar.
- [ ] Teclado: navegar o menu e a Biblioteca só com Tab/Enter; foco sempre visível.
- [ ] Celular real: abrir o site publicado e percorrer Início, Biblioteca e Chat.
- [ ] Admin: ver painel, trocar papel de usuário, editar e excluir um recurso de teste.
- [ ] Todos os links externos do catálogo: `node scripts/verificar-links.js` + conferência manual.

## 7.5 Limitações conhecidas (transparência)
- Recuperação de senha e exclusão da própria conta têm testes automatizados (`seguranca.test.js`, `conta.test.js`); a **troca de papel** de usuário pelo admin ainda não (backlog C62).
- O e-mail de recuperação de senha usa o Resend e só é enviado com `RESEND_API_KEY` e `MAIL_FROM` configurados; sem eles a tela avisa que o e-mail não está ativo.
- `npm test` pode ser repetido até 10 vezes em 15 minutos: o teste "o único administrador não pode se excluir" usa a conta admin real, e a exclusão de conta tem limite de 10 tentativas em 15 min por conta (reiniciar a API local zera a contagem).
- A qualidade das respostas da IA depende do modelo e não foi avaliada por especialista (backlog C44).
- Não foi feita auditoria WCAG formal nem teste de usabilidade com o público-alvo (backlog).
- As capturas de tela foram feitas em ambiente sem internet e sem chave da IA: vídeos aparecem em preto e o chat mostra "IA não configurada".
