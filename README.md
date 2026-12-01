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
- Os botões de inscrição abrem o Jotform externo, que não está integrado ao painel. Ainda não implementamos os modais próprios de inscrição.
- Textos e dados das edições precisam ser confirmados com a direção.

## 5. Estrutura de páginas e fluxo de navegação

```
login.html  ->  index.html  ->  conta.html (usuário conectado)
            ->  admin.html  (administrador)
index.html  ->  sobre.html
            ->  edicoes.html
            ->  contato.html
```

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

Abra `http://127.0.0.1:3000/`. A página inicial permite entrar ou criar uma conta. Usuários seguem para o site; a conta administrativa vai para `admin.html`.

As contas comuns ficam em `data/usuarios.json`, e as inscrições recebidas pela API, em `data/inscricoes.json`. As senhas das contas comuns são armazenadas como hashes. A pasta `data/` é ignorada pelo Git porque pode conter dados pessoais. Usuários podem alterar nome, e-mail e senha pela página aberta no indicador de conta.

## 8. Acesso administrativo

Nesta cópia do projeto, o usuário e a senha do administrador já estão no arquivo `.env`. Não precisa configurar nada: inicie o servidor com `node server.js` e entre pela tela de acesso.

As sessões duram 30 minutos e ficam salvas em `data/sessoes.json`, então continuam válidas se o servidor for reiniciado nesse período. Ao sair, a sessão é removida.

Para ver o fluxo completo de acesso, conta, inscrições, painel administrativo e API, consulte [Funcionamento do sistema](docs/funcionamento-do-sistema.md).