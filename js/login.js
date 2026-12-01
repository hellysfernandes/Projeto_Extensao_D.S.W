const formularioEntrar = document.getElementById("auth-form-entrar");
const formularioCadastro = document.getElementById("auth-form-cadastro");
const campoIdentificador = document.getElementById("auth-identificador");
const senhaEntrar = document.getElementById("auth-senha-entrar");
const nomeCadastro = document.getElementById("auth-nome");
const emailCadastro = document.getElementById("auth-email");
const senhaCadastro = document.getElementById("auth-senha-cadastro");
const erroAcesso = document.getElementById("auth-erro");
const botaoEntrar = document.getElementById("auth-entrar");
const botaoCadastrar = document.getElementById("auth-cadastrar");
const abaEntrar = document.getElementById("auth-aba-entrar");
const abaCadastro = document.getElementById("auth-aba-cadastro");

function mostrarErroAcesso(texto) {
  erroAcesso.textContent = texto;
  erroAcesso.hidden = texto === "";
}

function redirecionarPorPapel(papel) {
  window.location.replace(papel === "admin" ? "/admin.html" : "/index.html");
}

function definirModoAcesso(modo) {
  const cadastroAtivo = modo === "cadastro";
  formularioEntrar.hidden = cadastroAtivo;
  formularioCadastro.hidden = !cadastroAtivo;
  abaEntrar.classList.toggle("ativa", !cadastroAtivo);
  abaCadastro.classList.toggle("ativa", cadastroAtivo);
  abaEntrar.setAttribute("aria-pressed", String(!cadastroAtivo));
  abaCadastro.setAttribute("aria-pressed", String(cadastroAtivo));
  senhaEntrar.value = "";
  senhaCadastro.value = "";
  mostrarErroAcesso("");
}

function textoDoErro(falha) {
  return falha instanceof Error ? falha.message : String(falha);
}

async function verificarAcessoExistente() {
  try {
    const sessao = await obterSessao();
    if (sessao.autenticado) {
      redirecionarPorPapel(sessao.papel);
      return;
    }
  } catch (falha) {
    mostrarErroAcesso(textoDoErro(falha));
  }
}

abaEntrar.addEventListener("click", () => definirModoAcesso("entrar"));
abaCadastro.addEventListener("click", () => definirModoAcesso("cadastro"));

formularioEntrar.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mostrarErroAcesso("");
  botaoEntrar.disabled = true;

  try {
    const sessao = await entrarConta(campoIdentificador.value, senhaEntrar.value);
    senhaEntrar.value = "";
    redirecionarPorPapel(sessao.papel);
  } catch (falha) {
    mostrarErroAcesso(textoDoErro(falha));
  } finally {
    senhaEntrar.value = "";
    botaoEntrar.disabled = false;
  }
});

formularioCadastro.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mostrarErroAcesso("");
  botaoCadastrar.disabled = true;

  try {
    await cadastrarConta(nomeCadastro.value, emailCadastro.value, senhaCadastro.value);
    senhaCadastro.value = "";
    redirecionarPorPapel("user");
  } catch (falha) {
    mostrarErroAcesso(textoDoErro(falha));
  } finally {
    senhaCadastro.value = "";
    botaoCadastrar.disabled = false;
  }
});

verificarAcessoExistente();
