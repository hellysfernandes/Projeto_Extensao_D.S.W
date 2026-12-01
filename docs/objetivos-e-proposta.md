# Objetivos e Proposta de Solução

## 1. Objetivo geral

Desenvolver um site institucional para a Escola Missionária para
Vocacionados (ESMIV), com identidade visual atualizada, informações
organizadas e recursos que facilitem a divulgação da escola, o acesso às
informações das edições e o processo de inscrição de novos
participantes.

## 2. Objetivos específicos

-   Apresentar a história, a missão, a visão, os valores e as atividades
    desenvolvidas pela ESMIV.
-   Divulgar as edições da escola, incluindo datas, locais, programação
    e informações necessárias aos interessados.
-   Facilitar a comunicação entre a organização da ESMIV e o público
    interessado.
-   Disponibilizar um formulário de inscrição integrado ao site,
    permitindo que os interessados preencham seus dados sem precisar
    acessar uma plataforma externa.
-   Oferecer uma área administrativa para consulta e organização das
    inscrições recebidas.
-   Organizar os dados das inscrições de forma estruturada, utilizando
    JSON e o armazenamento local do navegador nesta primeira etapa.

## 3. Proposta de solução

A solução consiste no desenvolvimento de um site institucional com
páginas voltadas à apresentação da ESMIV e à divulgação de suas
atividades. Além disso, será disponibilizado um fluxo de inscrição e uma
área administrativa para auxiliar na organização dos participantes.

### 3.1. Páginas do site

**Página inicial (`index.html`)**

Apresentará a ESMIV, destacando sua proposta, suas atividades,
testemunhos, resultados alcançados e informações sobre a próxima edição.
Também deverá oferecer acesso direto ao processo de inscrição.

**Página Sobre nós (`sobre.html`)**

Apresentará a história da instituição, sua visão, missão, valores e
equipe responsável, permitindo que os visitantes conheçam melhor a
escola.

**Página Edições (`edicoes.html`)**

Reunirá informações sobre as edições realizadas e a edição atual,
incluindo datas, local, duração, investimento e demais informações
relevantes para os interessados.

**Página de Contato (`contato.html`)**

Disponibilizará informações de contato e canais de comunicação, como
e-mail e Instagram, além de um formulário para envio de mensagens e
esclarecimento de dúvidas.

### 3.2. Formulário de inscrição

O site contará com um formulário de inscrição apresentado em uma janela
modal, permitindo que o interessado realize o preenchimento sem precisar
sair da página.

O formulário será organizado em etapas, seguindo a estrutura do processo
de inscrição da ESMIV:

1.  **Informações do vocacionado:** dados pessoais, endereço, estado
    civil, gênero, escolaridade, profissão, filiação e informações sobre
    participação em edições anteriores.
2.  **Vida cristã e ministério:** tempo de conversão, igreja, liderança
    religiosa, atividades ministeriais e instrumentos musicais.
3.  **Experiência e motivação:** participação em outras escolas ou
    cursos de missões e justificativa para ingressar na ESMIV.
4.  **Saúde e emergência:** informações necessárias para a segurança do
    participante durante a imersão e dados de contato para situações de
    emergência.
5.  **Intercessores, pagamento e termos:** identificação de
    intercessores, escolha da forma de pagamento e confirmação de
    ciência dos requisitos e condições da inscrição.

O formulário deverá permitir o preenchimento dos campos obrigatórios e
opcionais, respeitando as condições específicas de cada etapa.

A conclusão do preenchimento não significará confirmação automática da
participação. Conforme as regras da ESMIV, a inscrição somente será
confirmada após a verificação dos termos e a confirmação do pagamento.

### 3.3. Área administrativa

Será disponibilizada uma página administrativa para auxiliar a
organização da ESMIV na consulta e no gerenciamento das inscrições
recebidas.

A proposta prevê a apresentação dos dados cadastrados em uma interface
organizada, facilitando a consulta das informações dos participantes e o
acompanhamento das inscrições.

Como os dados incluem informações pessoais e de saúde, o acesso a essa
área deverá ser tratado com cuidado. Nesta primeira etapa, não será
considerada a existência de um sistema de autenticação seguro, ficando
esse recurso para uma evolução futura.

## 4. Persistência dos dados

Nesta primeira etapa, os dados das inscrições serão organizados no
formato JSON e armazenados no `localStorage` do navegador por meio de
JavaScript.

O JSON será utilizado para estruturar as informações de cada inscrição,
enquanto o `localStorage` permitirá manter esses dados armazenados no
próprio navegador mesmo após o fechamento da página.

Essa abordagem possibilita desenvolver e demonstrar o fluxo de inscrição
sem a necessidade inicial de um servidor ou banco de dados.

Entretanto, essa solução possui limitações importantes:

-   Os dados ficam armazenados somente no navegador e no dispositivo em
    que foram cadastrados.
-   As inscrições não são compartilhadas automaticamente entre
    diferentes dispositivos ou usuários.
-   Os dados podem ser apagados pelo usuário ou pelo próprio navegador.
-   As informações armazenadas podem ser consultadas e modificadas por
    pessoas com acesso ao navegador e às ferramentas de desenvolvimento.
-   O `localStorage` não oferece mecanismos adequados de segurança para
    armazenar informações sensíveis, como CPF e dados de saúde.
-   A solução não substitui um banco de dados ou serviço de
    armazenamento em servidor.

Por essas razões, o armazenamento local será considerado uma solução
provisória para a primeira etapa do projeto, não sendo adequado para a
operação definitiva de um sistema real de inscrições.

## 5. Funcionalidades futuras

Alguns recursos não fazem parte da solução inicial e poderão ser
desenvolvidos em etapas posteriores:

-   **Banco de dados ou serviço externo:** permitir o armazenamento
    centralizado das inscrições e o acesso aos dados por diferentes
    dispositivos.
-   **Login e autenticação seguros:** controlar o acesso à área
    administrativa, definindo permissões para consulta, edição e
    gerenciamento das informações.
-   **Pagamento online:** permitir que os participantes realizem o
    pagamento da inscrição diretamente pela internet, com possibilidade
    de integração a um serviço de pagamento.
-   **Melhorias de privacidade e segurança:** implementar medidas
    adequadas para proteger os dados pessoais e sensíveis dos
    participantes, especialmente os dados de menores de idade.

## 6. Considerações finais

A proposta busca atender à necessidade da ESMIV de modernizar sua
presença digital e facilitar a divulgação de suas atividades, oferecendo
aos interessados um canal de acesso às informações da escola e um
processo de inscrição mais organizado.

A implementação inicial priorizará as funcionalidades essenciais para
demonstrar o funcionamento do site e do fluxo de inscrições. As
limitações relacionadas ao armazenamento local, à autenticação e à
segurança serão consideradas no planejamento das próximas etapas do
projeto.
