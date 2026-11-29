const inscricoesArmazenadas = [];
let proximoIdInscricao = 1;

function listarInscricoes() {
  return inscricoesArmazenadas.map((inscricao) => ({ ...inscricao }));
}

function salvarInscricao(dados) {
  if (dados === null || typeof dados !== "object" || Array.isArray(dados)) {
    throw new TypeError("Os dados da inscrição devem ser um objeto válido.");
  }

  const registro = {
    ...dados,
    id: `inscricao-${proximoIdInscricao}`,
    criadoEm: new Date().toISOString()
  };
  proximoIdInscricao += 1;
  inscricoesArmazenadas.push(registro);

  return { ...registro };
}

function removerInscricao(id) {
  const indice = inscricoesArmazenadas.findIndex((inscricao) => inscricao.id === id);

  if (indice === -1) {
    return false;
  }

  inscricoesArmazenadas.splice(indice, 1);
  return true;
}
