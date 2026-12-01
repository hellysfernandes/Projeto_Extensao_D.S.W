const URL_INSCRICOES = "/api/inscricoes";

async function requisitarJson(url, opcoes, contexto) {
  let resposta;
  try {
    resposta = await fetch(url, opcoes);
  } catch (falha) {
    throw new Error(`${contexto}: não foi possível conectar ao servidor de inscrições. ${falha.message}`);
  }

  let resultado;
  try {
    resultado = await resposta.json();
  } catch (falha) {
    const mensagem = resposta.ok
      ? "o servidor retornou uma resposta inválida."
      : `o servidor respondeu com erro ${resposta.status}.`;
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

async function listarInscricoes() {
  const inscricoes = await requisitarJson(URL_INSCRICOES, {}, "Não foi possível listar as inscrições");

  if (!Array.isArray(inscricoes)) {
    throw new Error("O servidor retornou uma lista de inscrições inválida.");
  }

  return inscricoes;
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
