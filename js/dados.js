const URL_INSCRICOES = "/api/inscricoes";

async function requisitarJson(url, opcoes, contexto) {
  let resposta;
  try {
    resposta = await fetch(url, {
      credentials: "same-origin",
      ...opcoes
    });
  } catch (falha) {
    throw new Error(`${contexto}: não foi possível conectar ao servidor de inscrições. ${falha.message}`);
  }

  let resultado;
  try {
    resultado = await resposta.json();
  } catch (falha) {
    let mensagem;
    if (resposta.ok) {
      mensagem = "o servidor retornou uma resposta inválida.";
    } else if (resposta.status === 405) {
      mensagem = "a API recusou o método (HTTP 405). " +
        "Inicie o site com 'node server.js' e acesse " +
        "http://127.0.0.1:3000; um servidor estático não atende ao cadastro.";
    } else {
      mensagem = `o servidor respondeu com erro ${resposta.status}.`;
    }
    const erro = new Error(`${contexto}: ${mensagem}`);
    erro.status = resposta.status;
    throw erro;
  }

  if (!resposta.ok) {
    const detalhe = resultado && typeof resultado.erro === "string"
      ? resultado.erro
      : `erro ${resposta.status}.`;
    const erro = new Error(`${contexto}: ${detalhe}`);
    erro.status = resposta.status;
    throw erro;
  }

  return resultado;
}

async function obterSessao() {
  const resultado = await requisitarJson("/api/sessao", {}, "Não foi possível verificar a sessão");
  if (
    !resultado ||
    typeof resultado.autenticado !== "boolean" ||
    !(
      resultado.papel === null ||
      resultado.papel === "admin" ||
      resultado.papel === "user"
    ) ||
    (resultado.autenticado && !resultado.papel)
  ) {
    throw new Error("O servidor retornou um estado de sessão inválido.");
  }

  return resultado;
}

async function obterMinhaConta() {
  const conta = await requisitarJson("/api/conta", {}, "Não foi possível carregar sua conta");
  if (
    !conta ||
    typeof conta.id !== "string" ||
    typeof conta.nome !== "string" ||
    typeof conta.email !== "string"
  ) {
    throw new Error("O servidor retornou dados de conta inválidos.");
  }

  return conta;
}

async function atualizarMinhaConta(nome, email) {
  const conta = await requisitarJson("/api/conta", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ nome, email })
  }, "Não foi possível atualizar sua conta");

  if (
    !conta ||
    typeof conta.id !== "string" ||
    typeof conta.nome !== "string" ||
    typeof conta.email !== "string"
  ) {
    throw new Error("O servidor retornou dados de conta inválidos.");
  }

  return conta;
}

async function alterarMinhaSenha(senhaAtual, novaSenha) {
  const resultado = await requisitarJson("/api/conta/senha", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ senhaAtual, novaSenha })
  }, "Não foi possível alterar sua senha");

  if (!resultado || typeof resultado.mensagem !== "string") {
    throw new Error("O servidor retornou uma resposta inválida ao alterar a senha.");
  }

  return resultado;
}

async function entrarConta(identificador, senha) {
  const resultado = await requisitarJson("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ identificador, senha })
  }, "Não foi possível entrar");

  if (
    !resultado ||
    !(resultado.papel === "admin" || resultado.papel === "user") ||
    typeof resultado.nome !== "string"
  ) {
    throw new Error("O servidor retornou dados de acesso inválidos.");
  }
  return resultado;
}

async function cadastrarConta(nome, email, senha) {
  const resultado = await requisitarJson("/api/cadastro", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ nome, email, senha })
  }, "Não foi possível criar a conta");

  if (!resultado || resultado.papel !== "user" || !resultado.usuario) {
    throw new Error("O servidor retornou dados de cadastro inválidos.");
  }
  return resultado;
}

async function logoutAdmin() {
  return requisitarJson("/api/logout", {
    method: "POST"
  }, "Não foi possível encerrar a sessão");
}

async function listarInscricoes() {
  const inscricoes = await requisitarJson(URL_INSCRICOES, {}, "Não foi possível listar as inscrições");

  if (!Array.isArray(inscricoes)) {
    throw new Error("O servidor retornou uma lista de inscrições inválida.");
  }

  return inscricoes;
}

async function listarUsuarios() {
  const usuarios = await requisitarJson("/api/usuarios", {}, "Não foi possível listar as contas");

  if (!Array.isArray(usuarios)) {
    throw new Error("O servidor retornou uma lista de contas inválida.");
  }

  return usuarios;
}

async function salvarInscricao(dados) {
  if (dados === null || typeof dados !== "object" || Array.isArray(dados)) {
    throw new TypeError("Os dados da inscrição devem ser um objeto válido.");
  }

  let corpo;
  try {
    corpo = JSON.stringify(dados);
  } catch (falha) {
    throw new Error(`Não foi possível preparar os dados da inscrição. ${falha.message}`);
  }

  if (typeof corpo !== "string") {
    throw new Error("Não foi possível preparar os dados da inscrição para envio.");
  }

  return requisitarJson(URL_INSCRICOES, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: corpo
  }, "Não foi possível salvar a inscrição");
}

async function removerInscricao(id) {
  try {
    await requisitarJson(
      `${URL_INSCRICOES}/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "Não foi possível excluir a inscrição"
    );
    return true;
  } catch (falha) {
    if (falha.status === 404) {
      return false;
    }

    throw falha;
  }
}
