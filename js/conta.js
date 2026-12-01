const formularioDadosConta = document.getElementById("conta-dados-form");
const formularioSenhaConta = document.getElementById("conta-senha-form");
const formulariosConta = document.getElementById("conta-formularios");
const nomeConta = document.getElementById("conta-nome");
const emailConta = document.getElementById("conta-email");
const mensagemContaPagina = document.getElementById("conta-mensagem");
const erroContaPagina = document.getElementById("conta-erro");
const botaoSairConta = document.getElementById("conta-sair");

function mostrarMensagemConta(texto) {
  mensagemContaPagina.textContent = texto;
  erroContaPagina.textContent = "";
  erroContaPagina.hidden = true;
}

function mostrarErroConta(texto) {
  mensagemContaPagina.textContent = "";
  erroContaPagina.textContent = texto;
  erroContaPagina.hidden = false;
}

function voltarAoLoginSeSessaoExpirou(falha) {
  if (falha.status === 401 || falha.status === 403) {
    window.location.replace("/");
    return true;
  }
  return false;
}

async function carregarDadosConta() {
  try {
    const sessao = await obterSessao();
    if (!sessao.autenticado || sessao.papel !== "user") {
      window.location.replace("/");
      return;
    }

    const conta = await obterMinhaConta();
    nomeConta.value = conta.nome;
    emailConta.value = conta.email;
    formulariosConta.hidden = false;
  } catch (falha) {
    if (!voltarAoLoginSeSessaoExpirou(falha)) {
      mostrarErroConta(falha.message);
    }
  }
}

formularioDadosConta.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const botao = formularioDadosConta.querySelector("button[type='submit']");
  botao.disabled = true;
  mostrarMensagemConta("Salvando os dados da conta...");

  try {
    const conta = await atualizarMinhaConta(nomeConta.value, emailConta.value);
    nomeConta.value = conta.nome;
    emailConta.value = conta.email;
    mostrarMensagemConta("Dados da conta atualizados.");
  } catch (falha) {
    if (!voltarAoLoginSeSessaoExpirou(falha)) {
      mostrarErroConta(falha.message);
    }
  } finally {
    botao.disabled = false;
  }
});

formularioSenhaConta.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const senhaAtual = document.getElementById("conta-senha-atual");
  const senhaNova = document.getElementById("conta-senha-nova");
  const confirmacao = document.getElementById("conta-senha-confirmacao");

  if (senhaNova.value !== confirmacao.value) {
    mostrarErroConta("A nova senha e a confirmação precisam ser iguais.");
    senhaAtual.value = "";
    senhaNova.value = "";
    confirmacao.value = "";
    return;
  }

  const botao = formularioSenhaConta.querySelector("button[type='submit']");
  botao.disabled = true;
  mostrarMensagemConta("Atualizando a senha...");

  try {
    const resultado = await alterarMinhaSenha(senhaAtual.value, senhaNova.value);
    mostrarMensagemConta(resultado.mensagem);
  } catch (falha) {
    if (!voltarAoLoginSeSessaoExpirou(falha)) {
      mostrarErroConta(falha.message);
    }
  } finally {
    formularioSenhaConta.reset();
    botao.disabled = false;
  }
});

botaoSairConta.addEventListener("click", async (evento) => {
  evento.preventDefault();
  botaoSairConta.setAttribute("aria-disabled", "true");

  try {
    await logoutAdmin();
    window.location.assign("/");
  } catch (falha) {
    mostrarErroConta(falha.message);
    botaoSairConta.removeAttribute("aria-disabled");
  }
});

carregarDadosConta();
