# 7. Testes e qualidade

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
cd backend
npm install
npm start          # terminal 1
npm test           # terminal 2  (TEST_API_URL opcional)
```

## 7.3b Atualização (23/11/2026)
O conjunto automatizado cresceu para **80 testes em 4 arquivos** (`backend/tests/`: `api.test.js`, `dashboard.test.js`, `care.test.js`, `me.test.js`), todos aprovados em um banco de teste isolado criado com o instalador atual (`banco-completo.sql`: 19 tabelas, 393 materiais, 15 temas). Os testes novos cobrem Meu plano na conta, pessoa de confiança do Modo crise (sem enviar e-mail), Primeiros passos, preferências de leitura, Minha evolução, conquistas, Opinião e a área administrativa. Rode com `npm test` na pasta `backend` (veja o README da raiz). Os resultados das seções 7.2 e do arquivo de evidências acima são os da primeira versão e foram mantidos como registro histórico.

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
- Não há testes automatizados para recuperação de senha, troca de papel/exclusão de usuário (backlog C62).
- O envio de e-mail de recuperação de senha **não está implementado** (o token só é devolvido fora de produção).
- A qualidade das respostas da IA depende do modelo e não foi avaliada por especialista (backlog C44).
- Não foi feita auditoria WCAG formal nem teste de usabilidade com o público-alvo (backlog).
- As capturas de tela foram feitas em ambiente sem internet e sem chave da IA: vídeos aparecem em preto e o chat mostra "IA não configurada".
