const campoBusca = document.getElementById("admin-busca");
const formularioBusca = document.getElementById("admin-form-busca");
const totalInscricoes = document.getElementById("admin-total");
const mensagem = document.getElementById("admin-mensagem");
const erro = document.getElementById("admin-erro");
const corpoTabela = document.getElementById("admin-corpo-tabela");
const dialogo = document.getElementById("admin-dialogo");
const detalhes = document.getElementById("admin-detalhes");
const resumoDetalhes = document.getElementById("admin-detalhes-resumo");
const conteudoDetalhes = document.getElementById("admin-detalhes-conteudo");
const posicaoDetalhes = document.getElementById("admin-detalhes-posicao");
const botaoDetalhesAnterior = document.getElementById("admin-detalhes-anterior");
const botaoDetalhesProxima = document.getElementById("admin-detalhes-proxima");
const painel = document.getElementById("admin-painel");
const botaoSair = document.getElementById("admin-sair");
const corpoTabelaUsuarios = document.getElementById("admin-corpo-usuarios");
const mensagemUsuarios = document.getElementById("admin-usuarios-mensagem");
const erroUsuarios = document.getElementById("admin-usuarios-erro");
const secoesDetalhes = [
  "Dados pessoais",
  "Vida cristã e ministério",
  "Experiência e motivação",
  "Saúde e emergência",
  "Pagamento e termos",
  "Outras informações"
];
const camposInscricao = {
  id: { rotulo: "Número", secao: "topo" },
  criadoEm: { rotulo: "Enviada em", secao: "topo" },
  nome: { rotulo: "Nome completo", secao: "Dados pessoais" },
  nomeCompleto: { rotulo: "Nome completo", secao: "Dados pessoais" },
  nascimento: { rotulo: "Data de nascimento", secao: "Dados pessoais" },
  dataNascimento: { rotulo: "Data de nascimento", secao: "Dados pessoais" },
  cpf: { rotulo: "CPF", secao: "Dados pessoais" },
  CPF: { rotulo: "CPF", secao: "Dados pessoais" },
  email: { rotulo: "E-mail", secao: "Dados pessoais" },
  whatsapp: { rotulo: "WhatsApp", secao: "Dados pessoais" },
  telefone: { rotulo: "Telefone", secao: "Dados pessoais" },
  logradouro: { rotulo: "Logradouro", secao: "Dados pessoais" },
  complemento: { rotulo: "Complemento", secao: "Dados pessoais" },
  bairro: { rotulo: "Bairro/localidade", secao: "Dados pessoais" },
  estado: { rotulo: "Estado", secao: "Dados pessoais" },
  cidade: { rotulo: "Cidade/município", secao: "Dados pessoais" },
  endereco: { rotulo: "Endereço", secao: "Dados pessoais" },
  estadoCivil: { rotulo: "Estado civil", secao: "Dados pessoais" },
  genero: { rotulo: "Gênero", secao: "Dados pessoais" },
  escolaridade: { rotulo: "Escolaridade", secao: "Dados pessoais" },
  profissao: { rotulo: "Profissão", secao: "Dados pessoais" },
  temFilhos: { rotulo: "Tem filhos?", secao: "Dados pessoais" },
  filhos: { rotulo: "Tem filhos?", secao: "Dados pessoais" },
  participouAntes: { rotulo: "Já participou de uma edição da ESMIV?", secao: "Dados pessoais" },
  filiacao: { rotulo: "Filiação (pai/mãe/responsável)", secao: "Dados pessoais" },
  nomePai: { rotulo: "Nome do pai", secao: "Dados pessoais" },
  nomeMae: { rotulo: "Nome da mãe", secao: "Dados pessoais" },
  nomeResponsavel: { rotulo: "Nome do responsável", secao: "Dados pessoais" },
  nomeResponsavel1: { rotulo: "Nome do primeiro responsável", secao: "Dados pessoais" },
  nomeResponsavel2: { rotulo: "Nome do segundo responsável", secao: "Dados pessoais" },
  instagram: { rotulo: "Nome no Instagram", secao: "Dados pessoais" },
  nomeInstagram: { rotulo: "Nome no Instagram", secao: "Dados pessoais" },
  tempoConversao: { rotulo: "Tempo de conversão", secao: "Vida cristã e ministério" },
  igreja: { rotulo: "Igreja a que pertence", secao: "Vida cristã e ministério" },
  tempoIgreja: { rotulo: "Tempo como congregado", secao: "Vida cristã e ministério" },
  tempoComoCongregado: { rotulo: "Tempo como congregado", secao: "Vida cristã e ministério" },
  pastor: { rotulo: "Pastor/dirigente/supervisor", secao: "Vida cristã e ministério" },
  nomePastor: { rotulo: "Pastor/dirigente/supervisor", secao: "Vida cristã e ministério" },
  contatoPastor: { rotulo: "Contato do pastor/dirigente/supervisor", secao: "Vida cristã e ministério" },
  liderDepartamento: { rotulo: "É líder de departamento/ministério?", secao: "Vida cristã e ministério" },
  liderMinisterio: { rotulo: "É líder de departamento/ministério?", secao: "Vida cristã e ministério" },
  tempoLideranca: { rotulo: "Tempo de liderança", secao: "Vida cristã e ministério" },
  dons: { rotulo: "Dons ministeriais que exerce", secao: "Vida cristã e ministério" },
  donsMinisteriais: { rotulo: "Dons ministeriais que exerce", secao: "Vida cristã e ministério" },
  instrumento: { rotulo: "Toca algum instrumento?", secao: "Vida cristã e ministério" },
  tocaInstrumento: { rotulo: "Toca algum instrumento?", secao: "Vida cristã e ministério" },
  qualInstrumento: { rotulo: "Instrumento que toca", secao: "Vida cristã e ministério" },
  tempoInstrumento: { rotulo: "Tempo que toca instrumento", secao: "Vida cristã e ministério" },
  escolasMissoes: { rotulo: "Escolas/cursos de missões que já participou", secao: "Experiência e motivação" },
  cursosMissoes: { rotulo: "Escolas/cursos de missões que já participou", secao: "Experiência e motivação" },
  escolaMissoes: { rotulo: "Escolas/cursos de missões que já participou", secao: "Experiência e motivação" },
  motivacao: { rotulo: "Por que deseja ser aluno(a) da ESMIV", secao: "Experiência e motivação" },
  motivoESMIV: { rotulo: "Por que deseja ser aluno(a) da ESMIV", secao: "Experiência e motivação" },
  porQueESMIV: { rotulo: "Por que deseja ser aluno(a) da ESMIV", secao: "Experiência e motivação" },
  possuiAlergia: { rotulo: "Possui alergia a algo?", secao: "Saúde e emergência" },
  alergia: { rotulo: "Possui alergia a algo?", secao: "Saúde e emergência" },
  qualAlergia: { rotulo: "Qual alergia?", secao: "Saúde e emergência" },
  problemaEstomacal: { rotulo: "Problemas estomacais ou intestinais?", secao: "Saúde e emergência" },
  problemasEstomacais: { rotulo: "Problemas estomacais ou intestinais?", secao: "Saúde e emergência" },
  qualProblemaEstomacal: { rotulo: "Qual problema estomacal ou intestinal?", secao: "Saúde e emergência" },
  qualProblemaEstomacalIntestinal: { rotulo: "Qual problema estomacal ou intestinal?", secao: "Saúde e emergência" },
  deficienciaFisica: { rotulo: "Possui deficiência física?", secao: "Saúde e emergência" },
  deficiencia: { rotulo: "Possui deficiência física?", secao: "Saúde e emergência" },
  qualDeficiencia: { rotulo: "Qual deficiência?", secao: "Saúde e emergência" },
  tomaRemedio: { rotulo: "Toma remédio regularmente?", secao: "Saúde e emergência" },
  tomaRemedioRegularmente: { rotulo: "Toma remédio regularmente?", secao: "Saúde e emergência" },
  qualRemedio: { rotulo: "Qual remédio?", secao: "Saúde e emergência" },
  restricaoAlimentar: { rotulo: "Possui restrição alimentar?", secao: "Saúde e emergência" },
  qualRestricaoAlimentar: { rotulo: "Qual restrição alimentar?", secao: "Saúde e emergência" },
  epilepsia: { rotulo: "Tem ou teve epilepsia?", secao: "Saúde e emergência" },
  temEpilepsia: { rotulo: "Tem ou teve epilepsia?", secao: "Saúde e emergência" },
  depressao: { rotulo: "Tem ou teve depressão?", secao: "Saúde e emergência" },
  temDepressao: { rotulo: "Tem ou teve depressão?", secao: "Saúde e emergência" },
  outroProblemaSaude: { rotulo: "Tem algum problema de saúde não mencionado?", secao: "Saúde e emergência" },
  problemaSaude: { rotulo: "Tem algum problema de saúde não mencionado?", secao: "Saúde e emergência" },
  qualOutroProblemaSaude: { rotulo: "Qual problema de saúde?", secao: "Saúde e emergência" },
  declaracaoSaude: { rotulo: "Declaração de Ciência e Responsabilidade", secao: "Saúde e emergência" },
  contatoEmergencia: { rotulo: "Nome do contato de emergência", secao: "Saúde e emergência" },
  nomeContatoEmergencia: { rotulo: "Nome do contato de emergência", secao: "Saúde e emergência" },
  telefoneEmergencia: { rotulo: "Telefone do contato de emergência", secao: "Saúde e emergência" },
  contatoEmergenciaTelefone: { rotulo: "Telefone do contato de emergência", secao: "Saúde e emergência" },
  telefoneContatoEmergencia: { rotulo: "Telefone do contato de emergência", secao: "Saúde e emergência" },
  contatoEmergenciaNome: { rotulo: "Nome do contato de emergência", secao: "Saúde e emergência" },
  intercessores: { rotulo: "Intercessores", secao: "Pagamento e termos" },
  formaPagamento: { rotulo: "Forma de pagamento", secao: "Pagamento e termos" },
  codigoIndicacao: { rotulo: "Código de indicação", secao: "Pagamento e termos" },
  termoCienciaResponsabilidade: { rotulo: "Termo de Ciência e Responsabilidade", secao: "Pagamento e termos" },
  termos: { rotulo: "Termos, Requisitos e Condições", secao: "Pagamento e termos" },
  informacoesVerdadeiras: { rotulo: "Declaração de veracidade das informações", secao: "Pagamento e termos" },
  concordaRegulamento: { rotulo: "Concordância com o regulamento da ESMIV", secao: "Pagamento e termos" },
  autorizacaoResponsavel: { rotulo: "Autorização do responsável legal (menores de 18 anos)", secao: "Pagamento e termos" },
  autorizacaoLegal: { rotulo: "Autorização do responsável legal (menores de 18 anos)", secao: "Pagamento e termos" },
  cienciaPagamento: { rotulo: "Ciência das condições e formas de pagamento", secao: "Pagamento e termos" },
  termoPagamento: { rotulo: "Ciência das condições e formas de pagamento", secao: "Pagamento e termos" },
  declaracaoVeracidade: { rotulo: "Declaração de veracidade das informações", secao: "Pagamento e termos" },
  concordoRegulamento: { rotulo: "Concordância com o regulamento da ESMIV", secao: "Pagamento e termos" },
  atenderRequisitos: { rotulo: "Confirmação dos requisitos de participação", secao: "Pagamento e termos" },
  entregarDocumentos: { rotulo: "Compromisso de entregar os documentos nos prazos", secao: "Pagamento e termos" },
  naoOmitirFatos: { rotulo: "Compromisso de não omitir fatos relevantes", secao: "Pagamento e termos" },
  confirmacaoPagamento: { rotulo: "Ciência de que a confirmação depende do pagamento", secao: "Pagamento e termos" }
};
const coresGraficos = [
  "#e8b931",
  "#68a6a6",
  "#d97962",
  "#9e86bd",
  "#7aaf73",
  "#d89c57",
  "#5f91bf",
  "#cc7695"
];
const graficos = [
  {
    titulo: "Forma de pagamento",
    campo: "formaPagamento",
    elemento: document.getElementById("admin-grafico-pagamento")
  },
  {
    titulo: "Gênero",
    campo: "genero",
    elemento: document.getElementById("admin-grafico-genero")
  },
  {
    titulo: "Estado civil",
    campo: "estadoCivil",
    elemento: document.getElementById("admin-grafico-estado-civil")
  },
  {
    titulo: "Participou antes",
    campo: "participouAntes",
    elemento: document.getElementById("admin-grafico-participou-antes")
  }
];
let inscricoes = null;
let inscricoesVisiveis = [];
let indiceInscricaoAtual = -1;
let botaoQueAbriuDetalhes = null;

function mostrarValor(valor) {
  if (valor === null || valor === undefined || (typeof valor === "string" && valor.trim() === "")) {
    return "Não informado";
  }

  if (typeof valor === "boolean") {
    return valor ? "Sim" : "Não";
  }

  if (Array.isArray(valor)) {
    const itens = valor.map(mostrarValor).filter((item) => item !== "Não informado");
    return itens.length > 0 ? itens.join(", ") : "Não informado";
  }

  if (typeof valor === "object") {
    const itens = Object.entries(valor)
      .map(([campo, item]) => [campo, mostrarValor(item)])
      .filter(([, item]) => item !== "Não informado")
      .map(([campo, item]) => `${formatarNomeCampo(campo)}: ${item}`);
    return itens.length > 0 ? itens.join(", ") : "Não informado";
  }

  const texto = String(valor).trim();
  const textoNormalizado = normalizar(texto);
  if (textoNormalizado === "true" || textoNormalizado === "sim") {
    return "Sim";
  }
  if (textoNormalizado === "false" || textoNormalizado === "nao") {
    return "Não";
  }

  return texto;
}

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatarData(valor) {
  if (valor === null || valor === undefined || String(valor).trim() === "") {
    return "Não informado";
  }

  const texto = String(valor).trim();
  let data;
  let incluirHora = true;
  const somenteData = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (somenteData) {
    data = new Date(Number(somenteData[1]), Number(somenteData[2]) - 1, Number(somenteData[3]));
    incluirHora = false;
    if (
      data.getFullYear() !== Number(somenteData[1]) ||
      data.getMonth() !== Number(somenteData[2]) - 1 ||
      data.getDate() !== Number(somenteData[3])
    ) {
      return texto;
    }
  } else {
    data = new Date(valor);
  }

  if (Number.isNaN(data.getTime())) {
    return texto;
  }

  const opcoes = incluirHora
    ? { dateStyle: "short", timeStyle: "short" }
    : { dateStyle: "short" };
  return new Intl.DateTimeFormat("pt-BR", opcoes).format(data);
}

function formatarNomeCampo(campo) {
  return String(campo)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .split(" ")
    .map((palavra) => palavra
      ? palavra.charAt(0).toLocaleUpperCase("pt-BR") + palavra.slice(1)
      : "")
    .join(" ");
}

function mascararCpf(valor) {
  const texto = mostrarValor(valor);
  if (texto === "Não informado") {
    return texto;
  }

  const digitos = String(valor).replace(/\D/g, "");
  if (digitos.length !== 11) {
    return "***.***.***-**";
  }

  return `***.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-**`;
}

function mostrarErro(texto) {
  erro.textContent = texto;
  erro.hidden = false;
}

function limparPainel() {
  inscricoes = null;
  inscricoesVisiveis = [];
  indiceInscricaoAtual = -1;
  botaoQueAbriuDetalhes = null;
  campoBusca.value = "";
  totalInscricoes.textContent = "0";
  mensagem.textContent = "";
  erro.textContent = "";
  erro.hidden = true;
  corpoTabela.replaceChildren();
  detalhes.replaceChildren();
  resumoDetalhes.replaceChildren();
  conteudoDetalhes.scrollTop = 0;
  posicaoDetalhes.textContent = "";
  graficos.forEach(({ elemento }) => elemento.replaceChildren());
  corpoTabelaUsuarios.replaceChildren();
}

function redirecionarParaLogin() {
  limparPainel();
  window.location.replace("/");
}

function mostrarPainel() {
  painel.hidden = false;
}

function textoDoErro(falha) {
  return falha instanceof Error ? falha.message : String(falha);
}

function renderizarGrafico(elemento, titulo, campo, registros) {
  elemento.replaceChildren();

  const estado = document.createElement("p");
  if (registros === null) {
    estado.textContent = "Não foi possível carregar os dados deste gráfico.";
    elemento.append(estado);
    return;
  }

  if (registros.length === 0) {
    estado.textContent = "Não há inscrições para exibir.";
    elemento.append(estado);
    return;
  }

  const contagens = new Map();
  registros.forEach((inscricao) => {
    const valor = inscricao[campo];
    const categoria = valor === null || valor === undefined || String(valor).trim() === ""
      ? "Não informado"
      : String(valor).trim();
    contagens.set(categoria, (contagens.get(categoria) || 0) + 1);
  });

  const pizza = document.createElement("div");
  pizza.className = "admin-pizza";
  pizza.setAttribute("role", "img");
  pizza.setAttribute("aria-label", `Gráfico de pizza: ${titulo}`);

  const fatias = [];
  let anguloInicial = 0;
  let indiceCor = 0;
  for (const quantidade of contagens.values()) {
    const anguloFinal = anguloInicial + (quantidade / registros.length) * 360;
    fatias.push(`${coresGraficos[indiceCor % coresGraficos.length]} ${anguloInicial}deg ${anguloFinal}deg`);
    anguloInicial = anguloFinal;
    indiceCor += 1;
  }
  pizza.style.background = `conic-gradient(${fatias.join(", ")})`;

  const legenda = document.createElement("ul");
  legenda.className = "admin-legenda";
  indiceCor = 0;
  for (const [categoria, quantidade] of contagens) {
    const cor = coresGraficos[indiceCor % coresGraficos.length];
    const percentual = new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: 1
    }).format((quantidade / registros.length) * 100);
    const item = document.createElement("li");
    const marcador = document.createElement("span");
    const nomeCategoria = document.createElement("span");
    const totalCategoria = document.createElement("span");
    const porcentagem = document.createElement("span");

    marcador.className = "admin-legenda-marcador";
    marcador.setAttribute("aria-hidden", "true");
    marcador.style.backgroundColor = cor;
    nomeCategoria.className = "admin-legenda-categoria";
    nomeCategoria.style.color = cor;
    nomeCategoria.textContent = categoria;
    totalCategoria.textContent = `${quantidade} ${quantidade === 1 ? "inscrição" : "inscrições"}`;
    porcentagem.textContent = `${percentual}%`;
    item.append(marcador, nomeCategoria, totalCategoria, porcentagem);
    legenda.append(item);
    indiceCor += 1;
  }

  elemento.append(pizza, legenda);
}

function renderizarGraficos(registros) {
  graficos.forEach(({ elemento, titulo, campo }) => {
    renderizarGrafico(elemento, titulo, campo, registros);
  });
}

function criarParDetalhe(rotulo, valor) {
  const grupo = document.createElement("div");
  const nomeCampo = document.createElement("dt");
  const valorCampo = document.createElement("dd");
  nomeCampo.textContent = rotulo;
  valorCampo.textContent = valor;
  if (valor === "Não informado") {
    valorCampo.className = "admin-valor-vazio";
  }
  grupo.append(nomeCampo, valorCampo);
  return grupo;
}

function formatarValorDetalhe(valor) {
  if (
    typeof valor === "string" &&
    /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(valor.trim())
  ) {
    return formatarData(valor);
  }
  return mostrarValor(valor);
}

function renderizarDetalheAtual() {
  const inscricao = inscricoesVisiveis[indiceInscricaoAtual];
  if (!inscricao) {
    return;
  }

  detalhes.replaceChildren();
  resumoDetalhes.replaceChildren();

  const titulo = document.getElementById("admin-titulo-detalhes");
  const nome = mostrarValor(inscricao.nome || inscricao.nomeCompleto);
  titulo.textContent = nome === "Não informado" ? "Detalhes da inscrição" : nome;

  const data = formatarData(inscricao.criadoEm);
  resumoDetalhes.append(
    criarParDetalhe(camposInscricao.id.rotulo, mostrarValor(inscricao.id)),
    criarParDetalhe(camposInscricao.criadoEm.rotulo, data)
  );

  const grupos = new Map(secoesDetalhes.map((secao) => [secao, []]));
  Object.entries(inscricao).forEach(([campo, valor]) => {
    if (campo === "id" || campo === "criadoEm") {
      return;
    }

    const definicao = Object.prototype.hasOwnProperty.call(camposInscricao, campo)
      ? camposInscricao[campo]
      : null;
    const secao = definicao ? definicao.secao : "Outras informações";
    grupos.get(secao).push({
      rotulo: definicao ? definicao.rotulo : formatarNomeCampo(campo),
      valor: formatarValorDetalhe(valor)
    });
  });

  secoesDetalhes.forEach((nomeSecao) => {
    const secao = document.createElement("section");
    const tituloSecao = document.createElement("h3");
    const lista = document.createElement("dl");
    secao.className = "admin-detalhes-secao";
    if (nomeSecao === "Saúde e emergência") {
      secao.classList.add("admin-detalhes-saude");
    }
    tituloSecao.textContent = nomeSecao;
    lista.className = "admin-detalhes-campos";

    const campos = grupos.get(nomeSecao);
    if (campos.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "admin-detalhes-sem-campos";
      vazio.textContent = "Nenhum campo registrado nesta seção.";
      secao.append(tituloSecao, vazio);
    } else {
      campos.forEach(({ rotulo, valor }) => {
        lista.append(criarParDetalhe(rotulo, valor));
      });
      secao.append(tituloSecao, lista);
    }
    detalhes.append(secao);
  });

  posicaoDetalhes.textContent = `${indiceInscricaoAtual + 1} de ${inscricoesVisiveis.length}`;
  botaoDetalhesAnterior.disabled = indiceInscricaoAtual <= 0;
  botaoDetalhesProxima.disabled = indiceInscricaoAtual >= inscricoesVisiveis.length - 1;
}

function mostrarDetalhes(inscricao, botao) {
  indiceInscricaoAtual = inscricoesVisiveis.indexOf(inscricao);
  if (indiceInscricaoAtual < 0) {
    return;
  }
  botaoQueAbriuDetalhes = botao;
  renderizarDetalheAtual();
  dialogo.showModal();
}

function navegarDetalhes(direcao) {
  const proximoIndice = indiceInscricaoAtual + direcao;
  if (proximoIndice < 0 || proximoIndice >= inscricoesVisiveis.length) {
    return;
  }
  indiceInscricaoAtual = proximoIndice;
  renderizarDetalheAtual();
}

function renderizarInscricoes() {
  if (inscricoes === null) {
    return;
  }

  corpoTabela.replaceChildren();
  totalInscricoes.textContent = inscricoes.length;

  const busca = normalizar(campoBusca.value.trim());
  const filtradas = inscricoes.filter((inscricao) => {
    const nome = normalizar(inscricao.nome);
    const cidade = normalizar(inscricao.cidade);
    return nome.includes(busca) || cidade.includes(busca);
  });
  inscricoesVisiveis = filtradas;

  if (inscricoes.length === 0) {
    mensagem.textContent = "Nenhuma inscrição cadastrada.";
    return;
  }

  if (filtradas.length === 0) {
    mensagem.textContent = "Nenhum resultado encontrado.";
    return;
  }

  mensagem.textContent = "";

  filtradas.forEach((inscricao) => {
    const linha = document.createElement("tr");
    const nome = document.createElement("td");
    const cidade = document.createElement("td");
    const email = document.createElement("td");
    const cpf = document.createElement("td");
    const data = document.createElement("td");
    const acoes = document.createElement("td");
    nome.textContent = mostrarValor(inscricao.nome);
    cidade.textContent = mostrarValor(inscricao.cidade);
    email.textContent = mostrarValor(inscricao.email);
    cpf.textContent = mascararCpf(inscricao.cpf ?? inscricao.CPF);
    data.textContent = formatarData(inscricao.criadoEm);

    const botaoDetalhes = document.createElement("button");
    botaoDetalhes.className = "btn sec";
    botaoDetalhes.type = "button";
    botaoDetalhes.textContent = "Ver detalhes";
    botaoDetalhes.addEventListener("click", () => mostrarDetalhes(inscricao, botaoDetalhes));

    const botaoExcluir = document.createElement("button");
    botaoExcluir.className = "btn sec";
    botaoExcluir.type = "button";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.addEventListener("click", () => excluirInscricao(inscricao));

    acoes.className = "admin-acoes";
    acoes.append(botaoDetalhes, botaoExcluir);
    linha.append(nome, cidade, email, cpf, data, acoes);
    corpoTabela.append(linha);
  });
}

async function carregarInscricoes() {
  let registros;
  try {
    registros = await listarInscricoes();
  } catch (falha) {
    if (falha.status === 401) {
      redirecionarParaLogin();
      return false;
    }
    if (falha.status === 403) {
      window.location.replace("/index.html");
      return false;
    }

    inscricoes = null;
    totalInscricoes.textContent = "-";
    mensagem.textContent = "";
    corpoTabela.replaceChildren();
    renderizarGraficos(null);
    mostrarErro(`Não foi possível carregar as inscrições. ${textoDoErro(falha)}`);
    return false;
  }

  inscricoes = registros;
  try {
    erro.textContent = "";
    erro.hidden = true;
    renderizarInscricoes();
    renderizarGraficos(inscricoes);
    return true;
  } catch (falha) {
    mostrarErro(`Não foi possível exibir as inscrições. ${textoDoErro(falha)}`);
    return false;
  }
}

async function excluirInscricao(inscricao) {
  if (!window.confirm(`Excluir a inscrição de ${mostrarValor(inscricao.nome)}?`)) {
    return;
  }

  try {
    if (!(await removerInscricao(inscricao.id))) {
      if (await carregarInscricoes()) {
        mostrarErro("Inscrição não encontrada.");
      }
      return;
    }

    await carregarInscricoes();
  } catch (falha) {
    if (falha.status === 401) {
      redirecionarParaLogin();
      return;
    }
    if (falha.status === 403) {
      window.location.replace("/index.html");
      return;
    }

    mostrarErro(`Não foi possível excluir a inscrição. ${textoDoErro(falha)}`);
  }
}

async function carregarUsuarios() {
  try {
    const usuarios = await listarUsuarios();
    corpoTabelaUsuarios.replaceChildren();
    erroUsuarios.textContent = "";
    erroUsuarios.hidden = true;

    if (usuarios.length === 0) {
      mensagemUsuarios.textContent = "Nenhuma conta de usuário cadastrada.";
      return;
    }

    mensagemUsuarios.textContent = "";
    usuarios.forEach((usuario) => {
      const linha = document.createElement("tr");
      const nome = document.createElement("td");
      const email = document.createElement("td");
      const data = document.createElement("td");
      nome.textContent = mostrarValor(usuario.nome);
      email.textContent = mostrarValor(usuario.email);
      data.textContent = formatarData(usuario.criadoEm);
      linha.append(nome, email, data);
      corpoTabelaUsuarios.append(linha);
    });
  } catch (falha) {
    if (falha.status === 401) {
      redirecionarParaLogin();
      return;
    }
    if (falha.status === 403) {
      window.location.replace("/index.html");
      return;
    }

    corpoTabelaUsuarios.replaceChildren();
    mensagemUsuarios.textContent = "";
    erroUsuarios.textContent = `Não foi possível carregar as contas. ${textoDoErro(falha)}`;
    erroUsuarios.hidden = false;
  }
}

async function iniciarAdmin() {
  try {
    const sessao = await obterSessao();
    if (!sessao.autenticado) {
      redirecionarParaLogin();
      return;
    }
    if (sessao.papel !== "admin") {
      window.location.replace("/index.html");
      return;
    }

    mostrarPainel();
    await Promise.all([carregarUsuarios(), carregarInscricoes()]);
  } catch (falha) {
    mostrarPainel();
    mostrarErro(`Não foi possível verificar a sessão. ${textoDoErro(falha)}`);
  }
}

botaoSair.addEventListener("click", async () => {
  botaoSair.disabled = true;
  try {
    await logoutAdmin();
    limparPainel();
    window.location.replace("/");
  } catch (falha) {
    mostrarErro(`Não foi possível encerrar a sessão. ${textoDoErro(falha)}`);
  } finally {
    botaoSair.disabled = false;
  }
});

formularioBusca.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensagem.textContent = "";
  renderizarInscricoes();
});
document.getElementById("admin-fechar-detalhes").addEventListener("click", () => dialogo.close());
botaoDetalhesAnterior.addEventListener("click", () => navegarDetalhes(-1));
botaoDetalhesProxima.addEventListener("click", () => navegarDetalhes(1));
dialogo.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    evento.preventDefault();
    dialogo.close();
  }
});
dialogo.addEventListener("close", () => {
  if (botaoQueAbriuDetalhes && botaoQueAbriuDetalhes.isConnected) {
    botaoQueAbriuDetalhes.focus();
  }
  botaoQueAbriuDetalhes = null;
});

iniciarAdmin();