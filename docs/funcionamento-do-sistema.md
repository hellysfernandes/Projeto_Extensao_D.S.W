# Como nosso sistema funciona

Aqui explicamos o que já dá para usar no site e como as partes se conectam.

Nosso site roda em um servidor Node.js. Usamos módulos que já vêm com o Node, sem banco de dados ou bibliotecas externas. As contas, inscrições e sessões ficam em arquivos JSON na pasta `data/`, que é local e não deve ser enviada ao Git.

## Iniciar nosso site

É necessário ter o Node.js 20.12 ou mais recente. Abra o PowerShell na pasta do projeto e execute:

node server.js

Com o servidor aberto, acesse `http://127.0.0.1:3000/`. Não abra os arquivos HTML diretamente nem use o Live Server: nesse caso, as chamadas à API não passam pelo servidor do projeto.

O endereço `127.0.0.1` permite acessar o site apenas na própria máquina. O servidor entrega as páginas HTML da raiz e os arquivos das pastas `css/`, `js/`. A pasta `data/` e arquivos internos, como `server.js`, não ficam disponíveis pelo navegador.

## Entrar e criar conta

Ao abrir o endereço do site, aparece a tela de acesso. Uma pessoa pode entrar com uma conta existente ou criar uma conta usando nome, e-mail e senha. Depois do cadastro, salvamos os dados da conta em `data/usuarios.json`.

Quem entra com uma conta comum pode navegar pelo site. O ponto no cabeçalho abre a página da conta, onde é possível alterar nome, e-mail e senha. O botão **Sair** encerra a sessão.

O administrador também entra por essa tela. Nesta cópia do projeto, o usuário e a senha já estão configurados no arquivo `.env`; não é preciso editar nem configurar nada. Basta iniciar o servidor com `node server.js` e usar esses dados na tela de acesso.

As senhas das contas comuns são protegidas antes de serem salvas. As sessões duram 30 minutos e também ficam salvas em `data/sessoes.json`; por isso, reiniciar o servidor não encerra uma sessão ainda válida. Ao sair ou quando a sessão expira, ela deixa de dar acesso. O arquivo guarda o hash do identificador da sessão, não o identificador usado pelo navegador.

## Inscrições

Os botões de inscrição nas páginas inicial e Edições abrem o Jotform externo. Ele não está integrado ao nosso sistema, então as respostas enviadas por lá não aparecem no painel. Ainda não implementamos os modais próprios de inscrição nem uma área de inscrição na conta.

No servidor, existe a rota `POST /api/inscricoes`, que grava os registros em `data/inscricoes.json`; o painel mostra os dados desse arquivo. Porém, nenhum formulário atual do site envia inscrições para essa rota. Portanto, o fluxo entre preencher um formulário e ver a inscrição no painel ainda não está implementado.

## Painel administrativo

Depois de entrar como administrador, a pessoa é direcionada ao painel. Ele mostra as contas cadastradas, a lista e o total de inscrições. Também permite buscar inscrições por nome ou cidade, abrir os detalhes e excluir um registro.

Criamos quatro gráficos de pizza: forma de pagamento, gênero, estado civil e participação em edições anteriores. Eles usam todas as inscrições, mesmo quando a busca está filtrando a tabela. Cada legenda mostra a categoria, a quantidade e a porcentagem. Os gráficos são feitos com CSS, sem biblioteca, e não usam dados de saúde.

## Rotas da API

Nossas páginas usam estas rotas para conversar com o servidor:

- `POST /api/cadastro` cria uma conta e inicia a sessão.
- `POST /api/login` confere o e-mail e a senha.
- `GET /api/sessao` informa se há uma sessão ativa; `POST /api/logout` encerra essa sessão.
- `GET /api/conta` consulta os dados da própria conta e `PATCH /api/conta` altera nome ou e-mail.
- `POST /api/conta/senha` troca a senha depois de conferir a senha atual.
- `GET /api/inscricoes` lista as inscrições para o administrador; `POST /api/inscricoes` recebe uma inscrição.
- `DELETE /api/inscricoes/:id` exclui uma inscrição.
- `GET /api/usuarios` lista as contas para o administrador.

As rotas do painel e da conta verificam a sessão antes de permitir o acesso. As requisições usam JSON e têm limite de tamanho. Os arquivos de dados são gravados de forma a reduzir o risco de perder o conteúdo se uma gravação falhar.

## Arquivos para consultar

- [`server.js`](../server.js): servidor, rotas da API, sessões e gravação dos arquivos.
- [`js/dados.js`](../js/dados.js): chamadas do site à API.
- [`js/login.js`](../js/login.js) e [`js/site-auth.js`](../js/site-auth.js): cadastro, login e estado de acesso no site.
- [`js/conta.js`](../js/conta.js): edição da conta e troca de senha.
- [`js/admin.js`](../js/admin.js) e [`css/admin.css`](../css/admin.css): painel, tabela e gráficos.
- `data/sessoes.json`: sessões ativas, guardadas localmente e ignoradas pelo Git.
- [`README.md`](../README.md): apresentação do projeto e instruções para iniciar o servidor.
