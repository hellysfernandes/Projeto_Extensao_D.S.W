const linkAcesso = document.getElementById("site-acesso");
const linkConta = document.getElementById("site-conta");
const linkSair = document.getElementById("site-sair");
const mensagemConta = document.getElementById("site-conta-mensagem");

async function mostrarAcessoDaConta() {
  try {
    const sessao = await obterSessao();
    if (!sessao.autenticado) {
      return;
    }

    linkSair.hidden = false;
    if (sessao.papel === "admin") {
      linkAcesso.href = "/admin.html";
      linkAcesso.textContent = "Painel administrativo";
    } else {
      linkAcesso.hidden = true;
      linkConta.hidden = false;
    }
  } catch (falha) {
    if (mensagemConta) {
      mensagemConta.textContent = `Não foi possível verificar sua sessão. ${falha.message}`;
    }
  }
}

linkSair.addEventListener("click", async (evento) => {
  evento.preventDefault();
  linkSair.setAttribute("aria-disabled", "true");
  try {
    await logoutAdmin();
    window.location.assign("/");
  } catch (falha) {
    if (mensagemConta) {
      mensagemConta.textContent = `Não foi possível encerrar a sessão. ${falha.message}`;
    }
    linkSair.removeAttribute("aria-disabled");
  }
});

mostrarAcessoDaConta();
