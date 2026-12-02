// Inscrição em etapas dentro de um modal (<dialog>).
//
// As páginas só precisam de um botão com o atributo data-abrir-inscricao:
// o modal inteiro é montado aqui, com DOM (nunca innerHTML), na primeira vez que abre.
// Depende de js/dados.js (salvarInscricao, obterSessao e obterMinhaConta).
//
// Atenção: o formulário tem CPF e dados de saúde. Esses dados só vão para
// salvarInscricao(); não são mostrados em nenhuma tela, nem no sucesso.
(() => {
  "use strict";

  const botoesAbrir = document.querySelectorAll("[data-abrir-inscricao]");
  if (botoesAbrir.length === 0) {
    return;
  }

  const IDADE_MINIMA = 13;
  const MAIORIDADE = 18;
  // Link do regulamento da ESMIV (Google Docs). Colar aqui o link do Jotform;
  // enquanto estiver vazio, o termo aparece sem link.
  const URL_REGULAMENTO = "";

  const SIM_NAO = ["Sim", "Não"];
  const ESTADOS = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
    "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
  ];
  const ESCOLARIDADE = [
    "Ensino fundamental incompleto",
    "Ensino fundamental completo",
    "Ensino médio incompleto",
    "Ensino médio completo",
    "Ensino superior incompleto",
    "Ensino superior completo",
    "Pós-graduação"
  ];

  // ---------------------------------------------------------------- validações

  // Idade em anos, ou null se a data for inválida. Data futura dá número negativo.
  function calcularIdade(iso) {
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!partes) {
      return null;
    }

    const ano = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);
    const data = new Date(ano, mes - 1, dia);
    if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
      return null;
    }

    const hoje = new Date();
    let idade = hoje.getFullYear() - ano;
    const mesAtual = hoje.getMonth() + 1;
    if (mesAtual < mes || (mesAtual === mes && hoje.getDate() < dia)) {
      idade -= 1;
    }
    return idade;
  }

  function ehMenor(dados) {
    const idade = calcularIdade(dados.nascimento);
    return idade !== null && idade >= 0 && idade < MAIORIDADE;
  }

  function validarNome(valor) {
    const palavras = valor.split(/\s+/);
    if (!palavras.every((palavra) => /^[\p{L}'’-]+$/u.test(palavra))) {
      return "Use apenas letras no nome.";
    }
    if (palavras.length < 2 || palavras.some((palavra) => palavra.length < 2)) {
      return "Informe nome e sobrenome.";
    }
    return "";
  }

  function validarEmail(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)
      ? ""
      : "Informe um e-mail válido, como nome@exemplo.com.";
  }

  function validarTelefone(valor) {
    let digitos = valor.replace(/\D/g, "");
    if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
      digitos = digitos.slice(2);
    }
    const ddd = Number(digitos.slice(0, 2));
    let valido = (digitos.length === 10 || digitos.length === 11) && ddd >= 11 && ddd <= 99;
    if (valido && digitos.length === 11 && digitos.charAt(2) !== "9") {
      valido = false;
    }
    return valido ? "" : "Informe o telefone com DDD, por exemplo (88) 99999-9999.";
  }

  function validarNascimento(valor) {
    const idade = calcularIdade(valor);
    if (idade === null || idade < 0 || idade > 110) {
      return "Informe uma data de nascimento válida.";
    }
    if (idade < IDADE_MINIMA) {
      return `A idade mínima para participar é ${IDADE_MINIMA} anos.`;
    }
    return "";
  }

  function validarCpf(valor) {
    const digitos = valor.replace(/\D/g, "");
    let valido = digitos.length === 11 && !/^(\d)\1{10}$/.test(digitos);
    for (let tamanho = 9; valido && tamanho < 11; tamanho += 1) {
      let soma = 0;
      for (let i = 0; i < tamanho; i += 1) {
        soma += Number(digitos[i]) * (tamanho + 1 - i);
      }
      valido = ((soma * 10) % 11) % 10 === Number(digitos[tamanho]);
    }
    return valido ? "" : "Informe um CPF válido, com 11 números.";
  }

  function validarInstagram(valor) {
    return /^@?[\w.]{1,30}$/.test(valor) ? "" : "Informe o nome de usuário, como @esmiv_oficial.";
  }

  const minimo = (quantidade, mensagem) => (valor) => (valor.length >= quantidade ? "" : mensagem);

  // ------------------------------------------------------------------- etapas
  //
  // Cada campo: { tipo, nome, rotulo, obrig, opcoes, ajuda, validar, ativo, ... }
  //   tipo: texto | email | tel | data | select | area | check | grupo | info | subtitulo
  //   obrig: true por padrão; false = opcional; função(dados) = depende de outras respostas
  //   ativo(dados): só aparece (e só vale) quando devolve true
  // Os nomes são os que o painel admin já reconhece (js/admin.js).

  const texto = (nome, rotulo, extra = {}) => ({ tipo: "texto", nome, rotulo, ...extra });
  const selecao = (nome, rotulo, opcoes, extra = {}) => ({ tipo: "select", nome, rotulo, opcoes, ...extra });
  const marcar = (nome, rotulo, extra = {}) => ({ tipo: "check", nome, rotulo, ...extra });
  const simNaoComQual = (nome, rotulo, nomeQual, rotuloQual) => [
    selecao(nome, rotulo, SIM_NAO),
    texto(nomeQual, rotuloQual, { ativo: (d) => d[nome] === "Sim" })
  ];

  const ETAPAS = [
    {
      titulo: "Requisitos e termos",
      campos: [
        {
          tipo: "info",
          titulo: "Requisitos para participar",
          itens: [
            "Idade a partir de 13 anos",
            "Mínimo de 1 (um) ano de conversão",
            "Carta de Autorização Ministerial assinada",
            "Carta de Autorização dos Responsáveis",
            "Ter bom testemunho na igreja e comunidade"
          ],
          paragrafo: "Concluir o formulário não garante a participação: ela só vale com os termos abaixo e o pagamento confirmado."
        },
        { tipo: "subtitulo", texto: "Termo de Ciência e Responsabilidade" },
        marcar("atenderRequisitos", "Estou ciente que devo atender todos os requisitos estabelecidos pela ESMIV."),
        marcar("entregarDocumentos", "Estou ciente que deverei apresentar, nos prazos estipulados, todos os documentos solicitados e necessários para participação desta edição da ESMIV."),
        marcar("naoOmitirFatos", "Estou ciente de que não posso omitir e/ou faltar com a verdade sobre fatos importantes e relevantes caso questionado neste formulário."),
        marcar("confirmacaoPagamento", "Estou ciente que para a devida confirmação da minha participação na ESMIV, é necessário o pagamento da taxa de inscrição.")
      ]
    },
    {
      titulo: "Informações pessoais",
      campos: [
        texto("nome", "Nome completo", {
          autocomplete: "name", validar: validarNome, vazio: "Informe seu nome completo."
        }),
        texto("nascimento", "Data de nascimento", {
          tipo: "data", autocomplete: "bday", validar: validarNascimento, vazio: "Informe sua data de nascimento."
        }),
        texto("cpf", "CPF", {
          inputmode: "numeric", placeholder: "000.000.000-00", validar: validarCpf, vazio: "Informe seu CPF."
        }),
        texto("email", "E-mail", {
          tipo: "email", autocomplete: "email", validar: validarEmail, vazio: "Informe seu e-mail."
        }),
        texto("whatsapp", "Telefone (WhatsApp)", {
          tipo: "tel", autocomplete: "tel", inputmode: "tel", placeholder: "(88) 99999-9999",
          validar: validarTelefone, vazio: "Informe seu telefone."
        }),
        texto("instagram", "Nome no Instagram", {
          obrig: false, placeholder: "@usuario", validar: validarInstagram
        }),
        selecao("genero", "Gênero", ["Masculino", "Feminino"]),
        selecao("estadoCivil", "Estado civil", ["Solteiro(a)", "Namorando", "Casado(a)", "Viúvo(a)"]),
        selecao("escolaridade", "Escolaridade", ESCOLARIDADE),
        texto("profissao", "Profissão", { obrig: false }),
        selecao("temFilhos", "Tem filhos?", SIM_NAO),
        selecao("participouAntes", "Participa ou já participou de alguma edição organizada pela ESMIV?", SIM_NAO)
      ]
    },
    {
      titulo: "Endereço e responsáveis",
      campos: [
        {
          tipo: "info",
          paragrafo: "Você tem menos de 18 anos: informe pelo menos um responsável e lembre de entregar a Carta de Autorização dos Responsáveis.",
          ativo: ehMenor
        },
        texto("logradouro", "Logradouro", { autocomplete: "address-line1" }),
        texto("complemento", "Complemento", { obrig: false }),
        texto("bairro", "Bairro/localidade"),
        selecao("estado", "Estado", ESTADOS),
        texto("cidade", "Cidade/município", { autocomplete: "address-level2" }),
        { tipo: "subtitulo", texto: "Filiação" },
        texto("nomeResponsavel1", "Nome do 1º responsável (pai, mãe ou responsável)", {
          obrig: ehMenor, ajuda: "Obrigatório para menores de 18 anos.",
          vazio: "Informe o nome de pelo menos um responsável."
        }),
        texto("nomeResponsavel2", "Nome do 2º responsável", { obrig: false })
      ]
    },
    {
      titulo: "Vida cristã e ministério",
      campos: [
        texto("tempoConversao", "Tempo de conversão", { placeholder: "Ex.: 3 anos" }),
        texto("igreja", "Nome da igreja a que pertence"),
        texto("tempoIgreja", "Tempo como congregado", { placeholder: "Ex.: 2 anos" }),
        texto("pastor", "Nome do pastor, dirigente ou supervisor"),
        texto("contatoPastor", "Contato do pastor, dirigente ou supervisor", {
          ajuda: "Telefone ou e-mail.",
          validar: minimo(5, "Informe um telefone ou e-mail para contato.")
        }),
        ...simNaoComQual("liderMinisterio", "É líder de departamento/ministério?", "tempoLideranca", "Há quanto tempo?"),
        {
          tipo: "grupo", nome: "dons", rotulo: "Dons ministeriais que exerce",
          opcoes: ["Cantar/Louvar", "Pregar", "Ensinar", "Músico", "Outro(s)"]
        },
        texto("donsOutros", "Quais outros dons?", { virtual: true, ativo: (d) => d.dons.includes("Outro(s)") }),
        ...simNaoComQual("tocaInstrumento", "Toca algum instrumento?", "qualInstrumento", "Qual instrumento?")
      ]
    },
    {
      titulo: "Experiência e motivação",
      campos: [
        {
          tipo: "area", nome: "escolasMissoes", obrig: false,
          rotulo: "Quais escolas/cursos de missões você já participou (além da ESMIV)?"
        },
        {
          tipo: "area", nome: "motivacao",
          rotulo: "Descreva com suas palavras por que você deseja ser aluno(a) da ESMIV",
          validar: minimo(10, "Conte um pouco mais (pelo menos 10 caracteres)."),
          vazio: "Conte por que você quer participar."
        }
      ]
    },
    {
      titulo: "Saúde e emergência",
      campos: [
        ...simNaoComQual("alergia", "Possui alergia a algo?", "qualAlergia", "Qual alergia?"),
        ...simNaoComQual("problemasEstomacais", "Possui problemas estomacais ou intestinais?", "qualProblemaEstomacal", "Qual problema?"),
        ...simNaoComQual("deficiencia", "Possui alguma deficiência física?", "qualDeficiencia", "Qual deficiência?"),
        ...simNaoComQual("tomaRemedio", "Toma remédio regularmente?", "qualRemedio", "Qual remédio?"),
        ...simNaoComQual("restricaoAlimentar", "Possui restrição alimentar?", "qualRestricaoAlimentar", "Qual restrição?"),
        selecao("epilepsia", "Tem ou teve algum caso de epilepsia?", SIM_NAO),
        selecao("depressao", "Tem ou teve algum problema de depressão?", SIM_NAO),
        ...simNaoComQual("outroProblemaSaude", "Tem algum problema de saúde não mencionado?", "qualOutroProblemaSaude", "Qual problema de saúde?"),
        marcar("declaracaoSaude", "Declaro que estou ciente de que devo informar necessidades relevantes e seguir as orientações de segurança durante a Imersão Missionária, pois sou totalmente responsável pelo cuidado pessoal que devo ter comigo mesmo, incluindo a alimentação e medicamentos específicos, caso necessário."),
        { tipo: "subtitulo", texto: "Contato de emergência" },
        texto("contatoEmergencia", "Nome do contato de emergência", { validar: validarNome }),
        texto("telefoneEmergencia", "Telefone do contato de emergência", {
          tipo: "tel", inputmode: "tel", placeholder: "(88) 99999-9999", validar: validarTelefone,
          vazio: "Informe o telefone do contato de emergência."
        })
      ]
    },
    {
      titulo: "Pagamento e termos",
      campos: [
        {
          tipo: "info",
          titulo: "Investimento: R$ 75,00 (50 vagas)",
          paragrafo: "Inclui kit aluno com material didático, alimentação, alojamento, translado no período prático e certificado. A inscrição só é confirmada após o pagamento, que deve ser feito até 08/01/2027, no credenciamento."
        },
        {
          tipo: "area", nome: "intercessores", obrig: false,
          rotulo: "Lista de intercessores",
          ajuda: "Escreva o nome de até 5 pessoas que vão orar por você durante a sua participação, uma por linha."
        },
        selecao("formaPagamento", "Qual forma de pagamento?", ["Pix", "Espécie", "Cartão de crédito 3x"]),
        texto("codigoIndicacao", "Código de indicação", { obrig: false }),
        { tipo: "subtitulo", texto: "Termos, requisitos e condições" },
        marcar("informacoesVerdadeiras", "Declaro que todas as informações prestadas são verdadeiras e fidedignas."),
        marcar("concordaRegulamento", "Declaro que li e concordo com o regulamento da ESMIV.", { link: URL_REGULAMENTO }),
        selecao("autorizacaoResponsavel", "Declaro que tenho autorização do responsável legal, se tiver menos de 18 anos.", SIM_NAO, {
          ajuda: "Quem tem menos de 18 anos precisa responder Sim.",
          validar: (valor, dados) => (valor === "Não" && ehMenor(dados)
            ? "Menores de 18 anos precisam da autorização do responsável legal."
            : "")
        }),
        marcar("cienciaPagamento", "Estou ciente de que a inscrição SOMENTE será confirmada após a realização do pagamento, que deverá ser efetuado até 08/01/2027, no credenciamento.")
      ]
    }
  ];

  // ----------------------------------------------------------- montagem do DOM

  function el(tag, propriedades = {}, ...filhos) {
    const no = document.createElement(tag);
    for (const [chave, valor] of Object.entries(propriedades)) {
      if (valor === undefined || valor === null || valor === false) {
        continue;
      }
      if (chave === "class") {
        no.className = valor;
      } else if (chave === "texto") {
        no.textContent = valor;
      } else {
        no.setAttribute(chave, valor === true ? "" : String(valor));
      }
    }
    no.append(...filhos.filter(Boolean));
    return no;
  }

  const registro = new Map(); // nome -> { campo, bloco, controle, erro, ajuda }
  const condicionais = []; // { campo, bloco }
  const camposPorEtapa = ETAPAS.map((etapa) => etapa.campos);
  const TIPOS_DE_ENTRADA = { texto: "text", email: "email", tel: "tel", data: "date" };

  let dialogo = null;
  let formulario = null;
  let corpo = null;
  let sucesso = null;
  let tituloSucesso = null;
  let textoProgresso = null;
  let barra = null;
  let erroGeral = null;
  let botaoVoltar = null;
  let botaoAvancar = null;
  const secoes = [];
  const titulos = [];

  let etapaAtual = 0;
  let enviando = false;
  let concluido = false;
  let abridor = null;
  let contaPreenchida = false;

  // Calendário próprio com seleção rápida de ano, mês e dia.
  function criarCalendario(input) {
    const wrapper = el("div", { class: "insc-calendario" });
    const botao = el("button", {
      type: "button", class: "insc-data-botao", "aria-haspopup": "dialog",
      "aria-expanded": "false", "aria-label": "Escolher data de nascimento"
    });
    const popup = el("div", { class: "insc-calendario-popup", hidden: true, role: "dialog", "aria-label": "Calendário" });
    const topo = el("div", { class: "insc-cal-topo" });
    const anterior = el("button", { type: "button", class: "insc-cal-nav", "aria-label": "Período anterior", texto: "‹" });
    const mesAno = el("button", { type: "button", class: "insc-cal-mes", texto: "" });
    const proximo = el("button", { type: "button", class: "insc-cal-nav", "aria-label": "Próximo período", texto: "›" });
    topo.append(anterior, mesAno, proximo);
    const semana = el("div", { class: "insc-cal-semana" });
    ["D", "S", "T", "Q", "Q", "S", "S"].forEach((dia) => semana.append(el("span", { texto: dia })));
    const dias = el("div", { class: "insc-cal-dias" });
    popup.append(topo, semana, dias);
    wrapper.append(input, botao, popup);

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const anoMinimo = 1900;
    let visual = input.value ? new Date(`${input.value}T12:00:00`) : new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    let modo = "dias";
    const formatar = (data) => data.toLocaleDateString("pt-BR");
    const iso = (data) => `${data.getFullYear()}-${String(data.getMonth()+1).padStart(2,"0")}-${String(data.getDate()).padStart(2,"0")}`;
    const nomesMeses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

    function atualizarBotao() {
      botao.textContent = input.value ? formatar(new Date(`${input.value}T12:00:00`)) : "dd/mm/aaaa";
      botao.classList.toggle("tem-data", Boolean(input.value));
    }
    function desenharDias() {
      mesAno.textContent = visual.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
      semana.hidden = false;
      dias.className = "insc-cal-dias";
      dias.replaceChildren();
      const primeiro = new Date(visual.getFullYear(), visual.getMonth(), 1);
      const inicio = primeiro.getDay();
      const quantidade = new Date(visual.getFullYear(), visual.getMonth()+1, 0).getDate();
      for (let i=0; i<inicio; i++) dias.append(el("span", { class: "insc-cal-vazio" }));
      for (let d=1; d<=quantidade; d++) {
        const data = new Date(visual.getFullYear(), visual.getMonth(), d);
        const valor = iso(data);
        const indisponivel = data > hoje;
        const classe = ["insc-cal-dia", valor === iso(hoje) ? "hoje" : "", valor === input.value ? "selecionado" : ""].filter(Boolean).join(" ");
        const celula = el("button", { type: "button", class: classe, texto: String(d), disabled: indisponivel, "aria-label": formatar(data) });
        celula.addEventListener("click", () => {
          input.value = valor;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          atualizarBotao(); fechar(); botao.focus();
        });
        dias.append(celula);
      }
      anterior.hidden = false;
      proximo.hidden = false;
      anterior.disabled = visual.getFullYear() === anoMinimo && visual.getMonth() === 0;
      proximo.disabled = visual.getFullYear() > hoje.getFullYear() || (visual.getFullYear() === hoje.getFullYear() && visual.getMonth() >= hoje.getMonth());
    }
    function desenharMeses() {
      mesAno.textContent = String(visual.getFullYear());
      semana.hidden = true;
      dias.className = "insc-cal-opcoes meses";
      dias.replaceChildren();
      nomesMeses.forEach((nome, indice) => {
        const futuro = new Date(visual.getFullYear(), indice, 1) > new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        const item = el("button", { type: "button", class: "insc-cal-opcao", texto: nome, disabled: futuro });
        item.addEventListener("click", () => { visual = new Date(visual.getFullYear(), indice, 1); modo = "dias"; desenhar(); });
        dias.append(item);
      });
      anterior.hidden = true; proximo.hidden = true;
    }
    function desenharAnos() {
      mesAno.textContent = "Selecione o ano";
      semana.hidden = true;
      dias.className = "insc-cal-opcoes anos";
      dias.replaceChildren();
      for (let ano = hoje.getFullYear(); ano >= anoMinimo; ano--) {
        const item = el("button", { type: "button", class: `insc-cal-opcao ${ano === visual.getFullYear() ? "ativo" : ""}`, texto: String(ano) });
        item.addEventListener("click", () => { visual = new Date(ano, visual.getMonth(), 1); modo = "meses"; desenhar(); });
        dias.append(item);
      }
      anterior.hidden = true; proximo.hidden = true;
    }
    function desenhar() {
      if (modo === "anos") desenharAnos();
      else if (modo === "meses") desenharMeses();
      else desenharDias();
      mesAno.setAttribute("aria-label", modo === "dias" ? "Escolher ano e mês" : "Voltar para seleção de ano");
    }
    function abrir() {
      visual = input.value ? new Date(`${input.value}T12:00:00`) : new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      modo = "dias"; popup.hidden = false; botao.setAttribute("aria-expanded", "true"); desenhar();
    }
    function fechar() { popup.hidden = true; botao.setAttribute("aria-expanded", "false"); }
    botao.addEventListener("click", () => popup.hidden ? abrir() : fechar());
    mesAno.addEventListener("click", () => {
      if (modo === "dias") modo = "anos";
      else if (modo === "meses") modo = "anos";
      desenhar();
    });
    anterior.addEventListener("click", () => { visual = new Date(visual.getFullYear(), visual.getMonth()-1, 1); desenhar(); });
    proximo.addEventListener("click", () => { if (!proximo.disabled) { visual = new Date(visual.getFullYear(), visual.getMonth()+1, 1); desenhar(); } });
    document.addEventListener("pointerdown", (evento) => { if (!wrapper.contains(evento.target)) fechar(); });
    document.addEventListener("keydown", (evento) => { if (evento.key === "Escape" && !popup.hidden) { fechar(); botao.focus(); } });
    atualizarBotao();
    return wrapper;
  }

  function criarCampo(campo) {
    if (campo.tipo === "subtitulo") {
      return el("h4", { class: "insc-sub", texto: campo.texto });
    }

    if (campo.tipo === "info") {
      const bloco = el("div", { class: "insc-info" });
      if (campo.titulo) {
        bloco.append(el("p", { class: "insc-info-titulo", texto: campo.titulo }));
      }
      if (campo.itens) {
        bloco.append(el("ul", {}, ...campo.itens.map((item) => el("li", { texto: item }))));
      }
      if (campo.paragrafo) {
        bloco.append(el("p", { texto: campo.paragrafo }));
      }
      if (campo.ativo) {
        condicionais.push({ campo, bloco });
      }
      return bloco;
    }

    const id = `insc-${campo.nome}`;
    const erro = el("p", { class: "insc-erro", id: `insc-erro-${campo.nome}` });
    const ajuda = campo.ajuda ? el("p", { class: "insc-ajuda", id: `insc-ajuda-${campo.nome}`, texto: campo.ajuda }) : null;
    const bloco = el("div", { class: "insc-campo", "data-campo": campo.nome });
    const opcional = campo.obrig === false
      ? el("span", { class: "insc-opcional", texto: " (opcional)" })
      : null;
    let controle;

    if (campo.tipo === "check") {
      controle = el("input", { type: "checkbox", id, name: campo.nome });
      const rotulo = el("label", { class: "insc-check", for: id }, controle, el("span", { texto: campo.rotulo }));
      if (campo.link) {
        rotulo.querySelector("span").append(
          " ",
          el("a", { href: campo.link, target: "_blank", rel: "noopener", texto: "Ler o regulamento" })
        );
      }
      bloco.append(rotulo);
    } else if (campo.tipo === "grupo") {
      controle = el("fieldset", { class: "insc-grupo", id }, el("legend", { texto: campo.rotulo }));
      campo.opcoes.forEach((opcao, indice) => {
        const idOpcao = `${id}-${indice}`;
        controle.append(el(
          "label", { class: "insc-check", for: idOpcao },
          el("input", { type: "checkbox", id: idOpcao, name: campo.nome, value: opcao }),
          el("span", { texto: opcao })
        ));
      });
      bloco.append(controle);
    } else {
      const rotulo = el("label", { for: id, texto: campo.rotulo }, opcional);
      if (campo.tipo === "select") {
        controle = el(
          "select", { id, name: campo.nome },
          el("option", { value: "", texto: "Selecione" }),
          ...campo.opcoes.map((opcao) => el("option", { value: opcao, texto: opcao }))
        );
      } else if (campo.tipo === "area") {
        controle = el("textarea", { id, name: campo.nome, rows: 4 });
      } else {
        controle = el("input", {
          type: TIPOS_DE_ENTRADA[campo.tipo],
          id,
          name: campo.nome,
          autocomplete: campo.autocomplete,
          inputmode: campo.inputmode,
          placeholder: campo.placeholder,
          max: campo.tipo === "data" ? new Date().toISOString().slice(0, 10) : false
        });
      }
      if (campo.tipo === "data") {
        const calendario = criarCalendario(controle);
        rotulo.addEventListener("click", (evento) => {
          evento.preventDefault();
          calendario.querySelector(".insc-data-botao").click();
        });
        bloco.append(rotulo, calendario);
      } else {
        bloco.append(rotulo, controle);
      }
    }

    if (ajuda) {
      bloco.append(ajuda);
      controle.setAttribute("aria-describedby", ajuda.id);
    }
    bloco.append(erro);

    registro.set(campo.nome, { campo, bloco, controle, erro, ajuda });
    if (campo.ativo) {
      condicionais.push({ campo, bloco });
    }
    return bloco;
  }

  function criarDialogo() {
    const botaoFechar = el("button", {
      type: "button", class: "insc-fechar", "aria-label": "Fechar inscrição"
    }, el("span", { "aria-hidden": "true", texto: "×" }));
    botaoFechar.addEventListener("click", fechar);

    textoProgresso = el("p", { class: "insc-progresso" });
    barra = el("div", { class: "insc-barra-preenchida" });
    const trilha = el("div", { class: "insc-barra", "aria-hidden": "true" }, barra);

    corpo = el("div", { class: "insc-corpo" }, textoProgresso, trilha);
    ETAPAS.forEach((etapa, indice) => {
      const titulo = el("h3", { class: "insc-titulo-etapa", tabindex: "-1", texto: etapa.titulo });
      const secao = el("section", { class: "insc-etapa", "aria-label": etapa.titulo, hidden: true }, titulo);
      etapa.campos.forEach((campo) => secao.append(criarCampo(campo)));
      secoes[indice] = secao;
      titulos[indice] = titulo;
      corpo.append(secao);
    });

    erroGeral = el("p", { class: "insc-erro-geral", role: "alert", tabindex: "-1", hidden: true });
    botaoVoltar = el("button", { type: "button", class: "btn sec insc-voltar", texto: "Voltar" });
    botaoAvancar = el("button", { type: "submit", class: "btn insc-avancar" });
    botaoVoltar.addEventListener("click", () => {
      if (!enviando && etapaAtual > 0) {
        irPara(etapaAtual - 1);
      }
    });

    const rodape = el(
      "div", { class: "insc-rodape" },
      erroGeral,
      el("div", { class: "insc-botoes" }, botaoVoltar, botaoAvancar)
    );
    formulario = el("form", { class: "insc-form", novalidate: true }, corpo, rodape);
    formulario.addEventListener("submit", aoEnviar);
    formulario.addEventListener("input", aoMudar);
    formulario.addEventListener("change", aoMudar);

    const botaoConcluir = el("button", { type: "button", class: "btn", texto: "Fechar" });
    botaoConcluir.addEventListener("click", fechar);
    tituloSucesso = el("h3", { class: "insc-titulo-etapa", tabindex: "-1", texto: "Inscrição recebida!" });
    sucesso = el(
      "div", { class: "insc-sucesso", hidden: true },
      el("div", { class: "insc-corpo" },
        tituloSucesso,
        el("p", { texto: "Recebemos o seu formulário. Falta só o pagamento: a inscrição somente é confirmada depois dele, até 08/01/2027, no credenciamento." }),
        el("p", { texto: "Lembre de levar a Carta de Autorização Ministerial assinada e, se tiver menos de 18 anos, a Carta de Autorização dos Responsáveis." })
      ),
      el("div", { class: "insc-rodape" }, el("div", { class: "insc-botoes" }, botaoConcluir))
    );

    dialogo = el(
      "dialog", { class: "insc-dialogo", "aria-labelledby": "insc-titulo-modal" },
      el("div", { class: "insc-cabecalho" },
        el("h2", { id: "insc-titulo-modal", texto: "Inscrição ESMIV Imersão 2027" }),
        botaoFechar),
      formulario,
      sucesso
    );
    dialogo.addEventListener("cancel", (evento) => {
      if (enviando) {
        evento.preventDefault();
      }
    });
    dialogo.addEventListener("close", aoFechar);
    document.body.append(dialogo);
    atualizarCondicionais();
  }

  // ---------------------------------------------------------- leitura e erros

  function lerValor(campo) {
    const { controle } = registro.get(campo.nome);
    if (campo.tipo === "check") {
      return controle.checked;
    }
    if (campo.tipo === "grupo") {
      return Array.from(controle.querySelectorAll("input:checked"), (caixa) => caixa.value);
    }
    return controle.value.trim();
  }

  function lerTudo() {
    const dados = {};
    registro.forEach(({ campo }) => {
      dados[campo.nome] = lerValor(campo);
    });
    return dados;
  }

  function mensagemDeErro(campo, dados) {
    if (campo.ativo && !campo.ativo(dados)) {
      return "";
    }

    const valor = dados[campo.nome];
    if (campo.tipo === "check") {
      return valor ? "" : "Marque esta opção para continuar.";
    }
    if (campo.tipo === "grupo") {
      return valor.length > 0 ? "" : "Marque pelo menos uma opção.";
    }

    const obrigatorio = typeof campo.obrig === "function" ? campo.obrig(dados) : campo.obrig !== false;
    if (valor === "") {
      if (!obrigatorio) {
        return "";
      }
      return campo.vazio || (campo.tipo === "select" ? "Selecione uma opção." : "Preencha este campo.");
    }
    return campo.validar ? campo.validar(valor, dados) : "";
  }

  function atualizarDescricao(registroCampo, comErro) {
    const ids = [];
    if (registroCampo.ajuda) {
      ids.push(registroCampo.ajuda.id);
    }
    if (comErro) {
      ids.push(registroCampo.erro.id);
    }
    if (ids.length > 0) {
      registroCampo.controle.setAttribute("aria-describedby", ids.join(" "));
    } else {
      registroCampo.controle.removeAttribute("aria-describedby");
    }
  }

  function mostrarErro(campo, mensagem) {
    const item = registro.get(campo.nome);
    item.erro.textContent = mensagem;
    item.controle.setAttribute("aria-invalid", "true");
    atualizarDescricao(item, true);
  }

  function limparErro(campo) {
    const item = registro.get(campo.nome);
    item.erro.textContent = "";
    item.controle.removeAttribute("aria-invalid");
    atualizarDescricao(item, false);
  }

  function focarCampo(campo) {
    const { controle } = registro.get(campo.nome);
    const alvo = campo.tipo === "grupo" ? controle.querySelector("input")
      : campo.tipo === "data" ? controle.parentElement.querySelector(".insc-data-botao") : controle;
    alvo.focus();
  }

  // Valida os campos de uma etapa, mostra os erros e devolve o primeiro campo inválido.
  function validarEtapa(indice) {
    const dados = lerTudo();
    let primeiro = null;
    camposPorEtapa[indice].forEach((campo) => {
      if (campo.tipo === "info" || campo.tipo === "subtitulo") {
        return;
      }
      const mensagem = mensagemDeErro(campo, dados);
      if (mensagem) {
        mostrarErro(campo, mensagem);
        primeiro = primeiro || campo;
      } else {
        limparErro(campo);
      }
    });
    return primeiro;
  }

  function atualizarCondicionais() {
    const dados = lerTudo();
    condicionais.forEach(({ campo, bloco }) => {
      const visivel = campo.ativo(dados);
      bloco.hidden = !visivel;
      if (!visivel && registro.has(campo.nome)) {
        limparErro(campo);
      }
    });
  }

  function aoMudar(evento) {
    const bloco = evento.target.closest("[data-campo]");
    atualizarCondicionais();
    if (!bloco || !registro.has(bloco.dataset.campo)) {
      return;
    }

    // Some com o erro assim que o campo é corrigido.
    const { campo, erro } = registro.get(bloco.dataset.campo);
    if (erro.textContent && !mensagemDeErro(campo, lerTudo())) {
      limparErro(campo);
    }
  }

  // --------------------------------------------------------------- navegação

  function irPara(indice) {
    etapaAtual = indice;
    secoes.forEach((secao, i) => {
      secao.hidden = i !== indice;
    });
    textoProgresso.textContent = `Etapa ${indice + 1} de ${ETAPAS.length}: ${ETAPAS[indice].titulo}`;
    barra.style.width = `${((indice + 1) / ETAPAS.length) * 100}%`;
    botaoVoltar.hidden = indice === 0;
    botaoAvancar.textContent = indice === ETAPAS.length - 1 ? "Enviar inscrição" : "Avançar";
    erroGeral.hidden = true;
    erroGeral.textContent = "";
    corpo.scrollTop = 0;
    titulos[indice].focus();
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    if (enviando || concluido) {
      return;
    }

    const invalido = validarEtapa(etapaAtual);
    if (invalido) {
      focarCampo(invalido);
      return;
    }

    if (etapaAtual < ETAPAS.length - 1) {
      irPara(etapaAtual + 1);
      return;
    }

    // Última etapa: confere todas de novo antes de enviar.
    for (let i = 0; i < ETAPAS.length; i += 1) {
      const campoInvalido = validarEtapa(i);
      if (campoInvalido) {
        irPara(i);
        focarCampo(campoInvalido);
        return;
      }
    }
    enviar();
  }

  // ------------------------------------------------------------------ envio

  function montarDados() {
    const lido = lerTudo();
    const dados = {};
    ETAPAS.forEach((etapa) => {
      etapa.campos.forEach((campo) => {
        if (campo.tipo === "info" || campo.tipo === "subtitulo" || campo.virtual) {
          return;
        }
        if (campo.ativo && !campo.ativo(lido)) {
          return;
        }

        let valor = lido[campo.nome];
        if (campo.nome === "cpf") {
          valor = valor.replace(/\D/g, "");
        }
        if (campo.nome === "dons") {
          valor = valor.map((dom) => (dom === "Outro(s)" ? `Outro(s): ${lido.donsOutros}` : dom));
        }
        if (valor !== "") {
          dados[campo.nome] = valor;
        }
      });
    });
    return dados;
  }

  function mostrarErroGeral(mensagem) {
    erroGeral.textContent = mensagem;
    erroGeral.hidden = false;
    erroGeral.focus();
  }

  async function enviar() {
    enviando = true;
    botaoAvancar.disabled = true;
    botaoVoltar.disabled = true;
    botaoAvancar.textContent = "Enviando…";
    erroGeral.hidden = true;
    erroGeral.textContent = "";

    try {
      await salvarInscricao(montarDados());
      concluido = true;
      formulario.hidden = true;
      sucesso.hidden = false;
      tituloSucesso.focus();
    } catch (falha) {
      const motivo = falha instanceof Error && falha.message
        ? falha.message
        : "Tente de novo em alguns instantes.";
      mostrarErroGeral(`Não foi possível enviar sua inscrição. ${motivo}`);
    } finally {
      enviando = false;
      botaoAvancar.disabled = false;
      botaoVoltar.disabled = false;
      botaoAvancar.textContent = "Enviar inscrição";
    }
  }

  // ------------------------------------------------------------ abrir e fechar

  // Com conta de usuário logada, já preenche nome e e-mail. Sem login (ou com o
  // servidor desligado), o formulário segue normal.
  async function preencherComConta() {
    if (contaPreenchida || typeof obterSessao !== "function" || typeof obterMinhaConta !== "function") {
      return;
    }

    try {
      const sessao = await obterSessao();
      if (!sessao.autenticado || sessao.papel !== "user") {
        return;
      }
      const conta = await obterMinhaConta();
      contaPreenchida = true;
      [["nome", conta.nome], ["email", conta.email]].forEach(([nome, valor]) => {
        const { controle } = registro.get(nome);
        if (!controle.value.trim()) {
          controle.value = valor;
        }
      });
    } catch (falha) {
      // Sem login ou sem servidor: nada a preencher.
    }
  }

  function recomecar() {
    formulario.reset();
    registro.forEach(({ campo }) => limparErro(campo));
    concluido = false;
    formulario.hidden = false;
    sucesso.hidden = true;
    contaPreenchida = false;
    etapaAtual = 0;
    atualizarCondicionais();
  }

  function abrir(botao) {
    if (!dialogo) {
      criarDialogo();
    }
    if (concluido) {
      recomecar();
    }
    abridor = botao;
    document.body.classList.add("insc-aberto");
    dialogo.showModal();
    if (!concluido) {
      irPara(etapaAtual);
    }
    preencherComConta();
  }

  function fechar() {
    if (!enviando && dialogo.open) {
      dialogo.close();
    }
  }

  function aoFechar() {
    document.body.classList.remove("insc-aberto");
    if (abridor) {
      abridor.focus();
    }
  }

  botoesAbrir.forEach((botao) => {
    botao.addEventListener("click", () => abrir(botao));
  });
})();