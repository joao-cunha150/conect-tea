# Conect TEA — Modo Demonstração

Esta versão foi preparada para testar o frontend e as funcionalidades do projeto **sem MySQL, Aiven, Render ou backend real**.

## Como abrir

1. Extraia o ZIP.
2. Abra a pasta `frontend` no VS Code.
3. Abra `demo.html` com o Live Server.
4. Escolha uma das contas demo.

Também é possível abrir `frontend/demo.html` diretamente no navegador, mas o Live Server costuma dar uma experiência melhor.

## Contas

### Usuário
- Email: `demo@conecttea.local`
- Senha: `123456`

### Administrador
- Email: `admin@conecttea.local`
- Senha: `123456`

## O que funciona sem banco

- autenticação demo
- cadastro de novos usuários
- painel
- biblioteca e filtros
- pesquisa
- abrir recursos
- favoritos
- histórico
- chat com respostas simuladas
- checklist
- lembretes
- modo foco
- cronômetro
- respiração guiada
- sons ambientes (quando houver arquivos de áudio)
- modo crise
- perfil e foto local
- alteração de senha
- preferências
- tema claro/escuro
- tamanho da fonte
- administração de usuários
- criação, edição e exclusão de recursos como administrador
- recuperação/redefinição de senha em modo demo

## Onde ficam os dados?

Somente no `localStorage` do navegador. Não há banco de dados e nenhuma informação é enviada para um servidor.

A página `frontend/demo.html` tem um botão para limpar os dados da demonstração.

## Observação

O chat é simulado localmente. Ele não usa uma chave da OpenAI nem uma API externa.

## Versão 1.5 — polimento do TCC

Esta versão adiciona uma experiência mais conectada, sem exigir backend ou banco de dados para a demonstração:

- Painel inicial com progresso, atalhos, continuar leitura e recomendações.
- Página **Explorar** para reunir Biblioteca, Chat, Ferramentas e temas.
- Página **Meu Plano** com objetivos, etapas e progresso local.
- Recomendações simples baseadas em histórico, favoritos e objetivos escolhidos.
- Biblioteca com seção "Para você" e filtros por formato.
- Modo de baixo estímulo com contato de apoio salvo localmente.
- Página de **Privacidade** explicando o funcionamento da demonstração.
- Navegação inferior para telas pequenas/celular.
- Pesquisa global e central de notificações integradas ao menu superior.

Tudo continua usando `localStorage` na versão demo. Para zerar a demonstração, use a opção de limpeza na página de Privacidade ou `resetConectTeaDemo()` no console.


## ✨ Melhorias da versão final

- Chat com status da Conect IA, contador de caracteres, copiar resposta e regenerar resposta.
- Biblioteca com filtros por público, duração e ordenação.
- Atalho para pedir ajuda à IA diretamente da Biblioteca.
- Refinos visuais, estados de conexão e responsividade.
- `.gitignore` protege o `backend/.env` e `node_modules`.

### Segurança
Nunca publique `backend/.env` nem coloque a chave Gemini em arquivos do frontend.
