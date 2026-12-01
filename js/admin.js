const campoBusca = document.getElementById("admin-busca");
const formularioBusca = document.getElementById("admin-form-busca");
const totalInscricoes = document.getElementById("admin-total");
const mensagem = document.getElementById("admin-mensagem");
const erro = document.getElementById("admin-erro");
const corpoTabela = document.getElementById("admin-corpo-tabela");
const dialogo = document.getElementById("admin-dialogo");
const detalhes = document.getElementById("admin-detalhes");
const painel = document.getElementById("admin-painel");
const botaoSair = document.getElementById("admin-sair");
const corpoTabelaUsuarios = document.getElementById("admin-corpo-usuarios");
const mensagemUsuarios = document.getElementById("admin-usuarios-mensagem");
const erroUsuarios = document.getElementById("admin-usuarios-erro");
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

function mostrarValor(valor) {
  if (valor === null || valor === undefined || (typeof valor === "string" && valor.trim() === "")) {
    return "-";
  }

  if (typeof valor === "object") {
    return JSON.stringify(valor);
  }

  return String(valor);
}

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatarData(valor) {
  const texto = mostrarValor(valor);
  const data = new Date(valor);

  if (texto === "-" || Number.isNaN(data.getTime())) {
    return texto;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(data);
}

function mostrarErro(texto) {
  erro.textContent = texto;
  erro.hidden = false;
}

function limparPainel() {
  inscricoes = null;
  campoBusca.value = "";
  totalInscricoes.textContent = "0";
  mensagem.textContent = "";
  erro.textContent = "";
  erro.hidden = true;
  corpoTabela.replaceChildren();
  detalhes.replaceChildren();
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

function mostrarDetalhes(inscricao) {
  detalhes.replaceChildren();

  for (const [campo, valor] of Object.entries(inscricao)) {
    const grupo = document.createElement("div");
    const nomeCampo = document.createElement("dt");
    const valorCampo = document.createElement("dd");
    nomeCampo.textContent = campo;
    valorCampo.textContent = mostrarValor(valor);
    grupo.append(nomeCampo, valorCampo);
    detalhes.append(grupo);
  }

  dialogo.showModal();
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
    const data = document.createElement("td");
    const acoes = document.createElement("td");
    nome.textContent = mostrarValor(inscricao.nome);
    cidade.textContent = mostrarValor(inscricao.cidade);
    email.textContent = mostrarValor(inscricao.email);
    data.textContent = formatarData(inscricao.criadoEm);

    const botaoDetalhes = document.createElement("button");
    botaoDetalhes.className = "btn sec";
    botaoDetalhes.type = "button";
    botaoDetalhes.textContent = "Ver detalhes";
    botaoDetalhes.addEventListener("click", () => mostrarDetalhes(inscricao));

    const botaoExcluir = document.createElement("button");
    botaoExcluir.className = "btn sec";
    botaoExcluir.type = "button";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.addEventListener("click", () => excluirInscricao(inscricao));

    acoes.className = "admin-acoes";
    acoes.append(botaoDetalhes, botaoExcluir);
    linha.append(nome, cidade, email, data, acoes);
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
});
campoBusca.addEventListener("input", () => {
  mensagem.textContent = "";
  renderizarInscricoes();
});
document.getElementById("admin-fechar-detalhes").addEventListener("click", () => dialogo.close());

iniciarAdmin();