# Como nosso sistema funciona

Aqui explicamos o que já dá para usar no site e como as partes se conectam.

Nosso site roda em um servidor Node.js, sem banco de dados ou bibliotecas externas. Contas, inscrições e sessões são gravadas em arquivos JSON na pasta local `data/`, ignorada pelo Git.

## Iniciar nosso site

É necessário ter o Node.js 20.12 ou mais recente. No PowerShell, na pasta do projeto, execute:

node server.js

Com o servidor aberto, acesse `http://127.0.0.1:3000/`. Não abra os arquivos HTML diretamente nem use o Live Server: nesse caso, as chamadas à API não passam pelo servidor do projeto.

O endereço `127.0.0.1` permite acessar o site apenas na própria máquina. O servidor entrega os arquivos HTML da raiz e os arquivos permitidos das pastas `css/`, `js/` e `img/`. A pasta `data/` e arquivos internos, como `server.js`, não ficam disponíveis pelo navegador.

## Páginas e acesso

O endereço `/` abre `login.html`. `index.html` e as demais páginas públicas podem ser acessadas sem login. `admin.html` exige uma sessão de administrador; `conta.html` exige uma sessão de usuário. Sem sessão, essas páginas redirecionam para `/`; se o tipo de conta não corresponder, o servidor redireciona para a página permitida.

## Entrar e criar conta

Na tela de acesso, é possível entrar ou criar uma conta com nome, e-mail e senha. As contas de usuário ficam em `data/usuarios.json`. As senhas são processadas com `crypto.scrypt` e um salt aleatório antes de serem salvas.

Quem entra com uma conta comum pode navegar pelo site. O ponto no cabeçalho abre a página da conta, onde é possível alterar nome, e-mail e senha. O botão **Sair** encerra a sessão.

O administrador também entra por essa tela. O servidor lê `ADMIN_USUARIO` e `ADMIN_SENHA` do arquivo `.env`; se `ADMIN_USUARIO` não estiver definido, usa `admin`. Sem `ADMIN_SENHA`, o login administrativo é recusado. O arquivo [`.env.example`](../.env.example) mostra os valores de exemplo: `ADMIN_USUARIO=admin` e `ADMIN_SENHA=defina-uma-senha-forte`. Não incluímos a senha local neste documento.

As sessões duram 30 minutos e são persistidas em `data/sessoes.json`, arquivo criado pelo servidor quando necessário. Por isso, reiniciar o servidor não encerra uma sessão ainda válida. O arquivo guarda o hash SHA-256 do identificador do cookie. Ao sair, a sessão é removida; depois de expirar, não dá mais acesso.

## Inscrições

Os botões atuais das páginas inicial e Edições abrem o Jotform externo, que não envia respostas para o nosso painel. O modal de inscrição previsto na SCRUM-29 está em desenvolvimento pelo Willyam. O arquivo `js/inscricao.js` não existe nesta cópia do projeto, então o estado desse arquivo fica a confirmar.

O servidor tem a rota pública `POST /api/inscricoes`. Ela grava o objeto JSON recebido em `data/inscricoes.json` e acrescenta somente `id` e `criadoEm` gerados pelo servidor. A função `salvarInscricao()` existe em `js/dados.js`, mas os HTML atuais não a chamam; por isso, o Jotform não alimenta o painel.

## Painel administrativo

Depois de entrar como administrador, a pessoa é direcionada ao painel. Ele mostra as contas cadastradas, a lista e o total de inscrições. Também permite buscar inscrições por nome ou cidade, abrir os detalhes e excluir um registro.

Criamos quatro gráficos de pizza: forma de pagamento, gênero, estado civil e participação em edições anteriores. Eles usam todas as inscrições, mesmo quando a busca está filtrando a tabela. Cada legenda mostra a categoria, a quantidade e a porcentagem. Os gráficos são feitos com CSS, sem biblioteca, e não usam dados de saúde.

## Rotas da API

| Método | Rota | Acesso | O que faz |
| --- | --- | --- | --- |
| `POST` | `/api/login` | Público | Confere as credenciais e inicia uma sessão. |
| `POST` | `/api/cadastro` | Público | Cria uma conta de usuário e inicia uma sessão. |
| `GET` | `/api/sessao` | Público | Informa se existe uma sessão válida. |
| `POST` | `/api/logout` | Público | Encerra a sessão indicada pelo cookie, se houver. |
| `GET` | `/api/conta` | Usuário conectado | Retorna os dados da própria conta. |
| `PATCH` | `/api/conta` | Usuário conectado | Altera nome e e-mail da própria conta. |
| `POST` | `/api/conta/senha` | Usuário conectado | Altera a senha após conferir a senha atual. |
| `GET` | `/api/inscricoes` | Administrador | Lista as inscrições. |
| `POST` | `/api/inscricoes` | Público | Grava o objeto enviado com `id` e `criadoEm` definidos pelo servidor. |
| `DELETE` | `/api/inscricoes/:id` | Administrador | Exclui uma inscrição. |
| `GET` | `/api/usuarios` | Administrador | Lista os dados públicos das contas. |

As requisições da API usam JSON e têm limite de 1 MB. Os arquivos são gravados por substituição atômica para reduzir o risco de corrupção.

## Arquivos para consultar

- [`server.js`](../server.js): servidor, rotas da API, sessões e gravação dos arquivos.
- [`js/dados.js`](../js/dados.js): chamadas do site à API.
- [`js/login.js`](../js/login.js) e [`js/site-auth.js`](../js/site-auth.js): cadastro, login e estado de acesso no site.
- [`js/conta.js`](../js/conta.js): edição da conta e troca de senha.
- [`js/admin.js`](../js/admin.js) e [`css/admin.css`](../css/admin.css): painel, tabela e gráficos.
- [`login.html`](../login.html), [`conta.html`](../conta.html), [`admin.html`](../admin.html) e [`index.html`](../index.html): páginas de acesso, conta, administração e início.
- [`README.md`](../README.md): apresentação do projeto e instruções para iniciar o servidor.

## Testes realizados

Em uma cópia isolada, testamos o login administrativo, a permanência da sessão após reiniciar o servidor e a remoção da sessão após o logout e outro reinício. Também executamos `node --check server.js` e `git diff --check`.
