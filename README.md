# Site da ESMIV

Nosso projeto de extensão é um site institucional para a ESMIV (Escola Missionária para Vocacionados). O site reúne informações sobre a escola, suas atividades e edições, além de oferecer recursos de inscrição e acesso administrativo.

Projeto da disciplina Desenvolvimento de Software para Web, da Universidade Federal do Ceará (UFC), Campus de Quixadá, semestre 2026.2.

## Equipe

| Nome | Matrícula | Cursos
| --- | --- |
| Kauã Tavares da Silva | 583039 | Redes de Computadores |
| Hellys Fernandes Barbosa | 605863 | Sistemas de Informação |
| Willyam de Sousa Almeida | 580930 | Redes de Computadores |
| Gabriel Holanda Cunha | 604896 | Engenharia de Software |

## Funcionalidades

- Páginas públicas com apresentação da ESMIV, sua história, edições, perguntas frequentes e canais de contato.
- Consulta do histórico de edições com filtros por ano e cidade, além de informações sobre a próxima edição.
- Formulário de contato com validação; ao enviar, o site prepara uma mensagem para abrir no WhatsApp. O número usado no link está marcado como teste no código.
- Inscrição em etapas por um modal, com validação dos campos e envio ao servidor. Também há links para o formulário externo do Jotform; as respostas enviadas pelo Jotform não aparecem no painel administrativo.
- Criação de conta e acesso de usuários. A página da conta permite atualizar nome, e-mail e senha.
- Painel administrativo com lista de contas e inscrições, busca por nome ou cidade, detalhes, exclusão de inscrições e gráficos por forma de pagamento, gênero, estado civil e participação anterior.
- Layout responsivo e recursos básicos de acessibilidade, como navegação identificada e mensagens de validação.

## Em desenvolvimento

- O link do regulamento da ESMIV ainda não está configurado no formulário de inscrição.
- Textos e dados das edições precisam ser confirmados com a direção da escola.

## Problema identificado

O site anterior da ESMIV foi criado em uma plataforma de páginas e ficou desatualizado, dificultando encontrar informações confiáveis sobre a escola, suas edições e formas de participar. Nosso site organiza esse conteúdo em páginas próprias para quem quer conhecer a ESMIV ou saber mais sobre uma edição.

## Público beneficiado

A ESMIV (Escola Missionária para Vocacionados), ligada à IADVC, promove capacitação missionária durante as férias escolares. Recebe jovens e adultos a partir de 13 anos para estudos e atividades práticas em comunidades. A primeira edição aconteceu em Paraipaba-CE, em janeiro de 2019. Nas seis primeiras edições registradas, mais de 3.800 pessoas foram evangelizadas.

O site é destinado a pessoas interessadas em conhecer ou participar da ESMIV, igrejas parceiras e à direção da escola.

Lideranças da escola:
- Presidente: Pr. Bráulio Medeiros, Pastor Presidente da IADVC
- Diretor: Pb. Daniel Aguiar

Contato oficial: esmiv.oficial@gmail.com e Instagram [@esmiv_oficial](https://instagram.com/esmiv_oficial). O [site anterior](https://esmiv6.webnode.page/) foi desenvolvido em uma plataforma de páginas.

## Interação com o cliente

- **Data:** 04/11/2026
- **Entrevistado:** Pb. Daniel Aguiar, diretor da escola
- **Canal:** WhatsApp
- **Contexto:** Nosso grupo buscava uma demanda real para o projeto. Como a ESMIV precisava atualizar sua presença na internet, conversamos com o diretor para entender a necessidade.
- **Pedido:** O site anterior tinha informações e imagens desatualizadas. A proposta inicial era criar um sistema mais amplo, mas o escopo combinado para esta etapa é um site institucional básico.

## Como executar

### Requisitos

- Node.js 20.12 ou mais recente.
- Não é necessário instalar dependências externas.

### Iniciar o servidor

1. Clone o repositório e entre na pasta do projeto:

   ```powershell
   git clone https://github.com/hellysfernandes/Projeto_Extensao_D.S.W.git
   cd Projeto_Extensao_D.S.W
   ```

2. Copie o arquivo de exemplo para criar `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Abra `.env` e defina `ADMIN_SENHA` com uma senha forte. O valor que vem no `.env.example` é apenas um exemplo. O usuário administrativo padrão é `admin`; se quiser, defina `ADMIN_USUARIO` no mesmo arquivo.

4. Inicie o servidor na pasta do projeto:

   ```powershell
   node server.js
   ```

5. Acesse [http://127.0.0.1:3000](http://127.0.0.1:3000).

Não abra os arquivos HTML diretamente nem use o Live Server: as páginas dependem do servidor Node.js para acessar a API.

## Como usar

- **Visitante:** acesse as páginas públicas pelo menu para conhecer a escola e suas edições. O formulário de contato prepara uma mensagem no WhatsApp; é necessário enviá-la pelo próprio WhatsApp.
- **Criar conta:** na tela inicial de acesso, escolha **Criar conta** e preencha nome, e-mail e senha. Após o cadastro, você será direcionado ao site.
- **Administrador:** na tela de acesso, entre com o usuário administrativo e a senha definida em `.env`. O acesso leva ao painel administrativo.
- **Painel:** consulte contas e inscrições, pesquise por nome ou cidade, abra os detalhes, exclua inscrições e veja os gráficos disponíveis.

## Estrutura do projeto

```text
server.js
login.html
index.html
sobre.html
edicoes.html
contato.html
conta.html
admin.html
.env.example
.gitignore
css/
js/
img/
data/ (arquivos JSON locais, ignorados pelo Git)
docs/
README.md
```

O servidor cria e usa arquivos JSON na pasta `data/` para armazenar contas, inscrições e sessões. Essa pasta é ignorada pelo Git.

## Documentação

- [Funcionamento do sistema](docs/funcionamento-do-sistema.md)
- [Inscrição](docs/inscricao.md)
- [Objetivos e proposta de solução](docs/objetivos-e-proposta.md)
- [Problema identificado e público beneficiado](docs/problema-e-publico.md)

## Limitações

- O projeto não usa banco de dados. Contas, inscrições e sessões ficam em arquivos JSON locais, na pasta `data/`.
- O servidor usa HTTP, não HTTPS, e escuta em `127.0.0.1`; o site funciona localmente enquanto o servidor estiver ligado.
- Os dados locais não são compartilhados entre instalações do projeto.
- O formulário de inscrição coleta dados pessoais, incluindo CPF e informações de saúde. Use apenas dados fictícios para testes.
- As inscrições enviadas pelo Jotform externo não são recebidas pelo painel administrativo.
