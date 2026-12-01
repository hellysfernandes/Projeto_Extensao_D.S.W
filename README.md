# Site da ESMIV

Projeto de extensão da disciplina Desenvolvimento de Software para Web (2026.2), da UFC, Campus Quixadá. Nosso grupo está desenvolvendo um site para apresentar a ESMIV e facilitar o acesso às informações sobre a escola.

## Equipe

- Kauã Tavares da Silva (583039)
- Hellys Fernandes Barbosa (605863)
- Willyam de Sousa Almeida (580930)
- Gabriel Holanda Cunha (604896)

## 1. Público beneficiado

A ESMIV (Escola Missionária para Vocacionados) é ligada à IADVC e promove capacitação missionária durante as férias escolares. Recebe jovens e adultos a partir de 13 anos para um período de estudos e atividades práticas em comunidades. A primeira edição aconteceu em Paraipaba-CE, em janeiro de 2019. Nas seis primeiras edições registradas, mais de 3.800 pessoas foram evangelizadas.

Lideranças da escola:
- Presidente: Pr. Bráulio Medeiros, Pastor Presidente da IADVC
- Diretor: Pb. Daniel Aguiar

Contato oficial: esmiv.oficial@gmail.com e Instagram [@esmiv_oficial](https://instagram.com/esmiv_oficial).
O site anterior está em https://esmiv6.webnode.page/.

## 2. Interação realizada

- **Data:** 04/11/2026
- **Entrevistado:** Pb. Daniel Aguiar, diretor da escola
- **Canal:** WhatsApp
- **Contexto:** Nosso grupo buscava uma demanda real para o projeto. Como a ESMIV precisava atualizar sua presença na internet, conversamos com o diretor para entender a necessidade.
- **Pedido:** O site anterior tinha informações e imagens desatualizadas. A proposta inicial era criar um sistema mais amplo, mas, por enquanto, o escopo combinado é um site institucional básico.

## 3. Problema identificado

O site anterior foi feito em um construtor de páginas e acabou ficando desatualizado. Isso dificultava encontrar informações confiáveis sobre a escola, suas edições e formas de participar. Nosso site reúne esse conteúdo em páginas próprias, organizadas para quem quer conhecer a ESMIV ou saber mais sobre a próxima edição.

## 4. Escopo

Nosso objetivo é apresentar a escola, sua história e suas atividades, além de orientar quem deseja participar.

Para a primeira versão, definimos estas funcionalidades:
- Página inicial com apresentação da escola, como funciona, testemunhos e números
- Página Sobre nós com visão, missão, valores, história, liderança e dados das edições
- Página Edições com as informações da edição atual
- Página de Contato com formulário, e-mail e Instagram
- Layout responsivo e cuidados iniciais de acessibilidade

O que ainda falta nesta versão:
- O formulário de contato valida os campos, mas ainda não envia mensagens.
- Os botões atuais abrem o Jotform externo, que não envia respostas ao painel. O modal previsto na SCRUM-29 está em desenvolvimento pelo Willyam; `js/inscricao.js` não existe nesta cópia, então o estado do arquivo fica a confirmar.
- Textos e dados das edições precisam ser confirmados com a direção.

## 5. Estrutura de páginas e fluxo de navegação

```
login.html  ->  index.html  ->  conta.html (usuário conectado)
            ->  admin.html  (administrador)
index.html  ->  sobre.html
            ->  edicoes.html
            ->  contato.html
```

O endereço `/` abre `login.html`. `index.html` e as outras páginas públicas não exigem login. `conta.html` exige uma sessão de usuário e `admin.html`, uma sessão administrativa.

## 6. Arquivos principais

```
server.js
login.html
conta.html
admin.html
index.html
sobre.html
edicoes.html
contato.html
.env.example
css/
js/
img/
data/ (arquivos locais ignorados pelo Git)
docs/
README.md
```

## 7. Acesso e servidor local

O servidor usa módulos nativos do Node.js, sem banco de dados ou dependências externas. Ele escuta em `127.0.0.1:3000`, acessível apenas na própria máquina. É necessário usar Node.js 20.12 ou mais recente.

Na pasta do projeto, inicie o servidor:

node server.js

Abra `http://127.0.0.1:3000/`. A tela permite entrar ou criar uma conta. Usuários seguem para `index.html`; administradores seguem para `admin.html`.

As contas de usuário ficam em `data/usuarios.json`; as senhas são processadas com `crypto.scrypt` e salt. As inscrições recebidas pela API ficam em `data/inscricoes.json`. As sessões duram 30 minutos e são gravadas em `data/sessoes.json`, arquivo criado pelo servidor quando necessário. Elas continuam válidas após reiniciar o servidor, até expirarem ou a pessoa sair. Esses arquivos ficam na pasta `data/`, ignorada pelo Git. Usuários podem alterar nome, e-mail e senha na página aberta pelo indicador de conta.

## 8. Acesso administrativo

O servidor lê `ADMIN_USUARIO` e `ADMIN_SENHA` do arquivo `.env`. Se `ADMIN_USUARIO` não estiver definido, usa `admin`; sem `ADMIN_SENHA`, o login administrativo é recusado. O [`.env.example`](.env.example) contém `ADMIN_USUARIO=admin` e `ADMIN_SENHA=defina-uma-senha-forte` como valores de exemplo. Não coloque a senha real no README nem envie o `.env` ao Git.

Ao sair, a sessão é removida. O arquivo `.env` também é ignorado pelo Git.

Para ver o fluxo completo de acesso, conta, inscrições, painel administrativo e API, consulte [Funcionamento do sistema](docs/funcionamento-do-sistema.md).