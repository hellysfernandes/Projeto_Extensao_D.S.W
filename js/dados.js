const CHAVE_INSCRICOES = "esmiv.inscricoes";

function lerInscricoesArmazenadas() {
  let conteudo;

  try {
    conteudo = window.localStorage.getItem(CHAVE_INSCRICOES);
  } catch (erro) {
    throw new Error("Não foi possível ler as inscrições do armazenamento do navegador.");
  }

  if (conteudo === null) {
    return [];
  }

  let inscricoes;
  try {
    inscricoes = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error("Os dados salvos das inscrições não contêm um JSON válido.");
  }

  if (!Array.isArray(inscricoes)) {
    throw new Error("Os dados salvos das inscrições precisam ser um array JSON.");
  }

  return inscricoes;
}

function gravarInscricoes(inscricoes) {
  let conteudo;
  try {
    conteudo = JSON.stringify(inscricoes);
  } catch (erro) {
    throw new Error("Não foi possível converter as inscrições para JSON.");
  }

  try {
    window.localStorage.setItem(CHAVE_INSCRICOES, conteudo);
  } catch (erro) {
    throw new Error("Não foi possível gravar as inscrições no armazenamento do navegador.");
  }
}

function listarInscricoes() {
  return lerInscricoesArmazenadas().map((inscricao) => ({ ...inscricao }));
}

function salvarInscricao(dados) {
  if (dados === null || typeof dados !== "object" || Array.isArray(dados)) {
    throw new TypeError("Os dados da inscrição devem ser um objeto válido.");
  }

  const inscricoes = lerInscricoesArmazenadas();
  const baseId = `inscricao-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const idsExistentes = new Set(inscricoes.map((inscricao) => inscricao && inscricao.id));
  let id = baseId;
  let sufixo = 1;

  while (idsExistentes.has(id)) {
    id = `${baseId}-${sufixo}`;
    sufixo += 1;
  }

  const registro = {
    ...dados,
    id,
    criadoEm: new Date().toISOString()
  };

  gravarInscricoes([...inscricoes, registro]);
  return { ...registro };
}

function removerInscricao(id) {
  const inscricoes = lerInscricoesArmazenadas();
  const indice = inscricoes.findIndex((inscricao) => inscricao && inscricao.id === id);

  if (indice === -1) {
    return false;
  }

  inscricoes.splice(indice, 1);
  gravarInscricoes(inscricoes);
  return true;
}
