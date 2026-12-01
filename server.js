const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const HOST = "127.0.0.1";
const PORTA = 3000;
const RAIZ = __dirname;
const PASTA_DADOS = path.join(RAIZ, "data");
const ARQUIVO_INSCRICOES = path.join(PASTA_DADOS, "inscricoes.json");
const TAMANHO_MAXIMO = 1024 * 1024;
const TIPOS_MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};
const EXTENSOES_POR_PASTA = {
  css: new Set([".css"]),
  js: new Set([".js"]),
  img: new Set([".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".ico"])
};

let filaDeAlteracoes = Promise.resolve();

function enviarJson(resposta, status, dados) {
  resposta.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  resposta.end(JSON.stringify(dados));
}

function criarErro(status, mensagem) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

function executarEmSequencia(operacao) {
  const anterior = filaDeAlteracoes;
  let liberar;
  filaDeAlteracoes = new Promise((resolve) => {
    liberar = resolve;
  });

  return (async () => {
    await anterior;
    try {
      return await operacao();
    } finally {
      liberar();
    }
  })();
}

async function lerInscricoes() {
  let conteudo;
  try {
    conteudo = await fs.promises.readFile(ARQUIVO_INSCRICOES, "utf8");
  } catch (erro) {
    if (erro.code === "ENOENT") {
      return [];
    }

    throw new Error(`Não foi possível ler o arquivo de inscrições. ${erro.message}`);
  }

  let inscricoes;
  try {
    inscricoes = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error("O arquivo data/inscricoes.json contém JSON inválido e não foi alterado.");
  }

  if (!Array.isArray(inscricoes) || inscricoes.some((registro) => (
    registro === null || typeof registro !== "object" || Array.isArray(registro)
  ))) {
    throw new Error("O arquivo data/inscricoes.json deve conter uma lista de inscrições válida.");
  }

  return inscricoes;
}

async function renomearArquivo(temporario) {
  for (let tentativa = 1; tentativa <= 3; tentativa += 1) {
    try {
      await fs.promises.rename(temporario, ARQUIVO_INSCRICOES);
      return;
    } catch (erro) {
      const erroDeArquivoOcupado = ["EPERM", "EACCES", "EBUSY"].includes(erro.code);
      if (!erroDeArquivoOcupado || tentativa === 3) {
        throw erro;
      }

      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }
}

async function gravarInscricoes(inscricoes) {
  await fs.promises.mkdir(PASTA_DADOS, { recursive: true });

  const temporario = path.join(
    PASTA_DADOS,
    `inscricoes-${crypto.randomBytes(8).toString("hex")}.tmp`
  );
  const conteudo = `${JSON.stringify(inscricoes, null, 2)}\n`;

  try {
    await fs.promises.writeFile(temporario, conteudo, {
      encoding: "utf8",
      flag: "wx"
    });
    await renomearArquivo(temporario);
  } catch (erro) {
    try {
      await fs.promises.unlink(temporario);
    } catch (erroLimpeza) {
      if (erroLimpeza.code !== "ENOENT") {
        console.error("Não foi possível remover o arquivo temporário:", erroLimpeza.message);
      }
    }

    throw new Error(`Não foi possível salvar o arquivo de inscrições. ${erro.message}`);
  }
}

function lerCorpoJson(requisicao) {
  return new Promise((resolve, reject) => {
    const tamanhoInformado = Number(requisicao.headers["content-length"]);
    if (Number.isFinite(tamanhoInformado) && tamanhoInformado > TAMANHO_MAXIMO) {
      requisicao.resume();
      reject(criarErro(413, "O corpo da requisição excede o limite de 1 MB."));
      return;
    }

    const partes = [];
    let tamanho = 0;
    let excedeuLimite = false;

    requisicao.on("data", (parte) => {
      if (excedeuLimite) {
        return;
      }

      tamanho += parte.length;
      if (tamanho > TAMANHO_MAXIMO) {
        excedeuLimite = true;
        requisicao.resume();
        reject(criarErro(413, "O corpo da requisição excede o limite de 1 MB."));
        return;
      }

      partes.push(parte);
    });

    requisicao.on("end", () => {
      if (excedeuLimite) {
        return;
      }

      if (tamanho === 0) {
        reject(criarErro(400, "Envie um objeto JSON no corpo da requisição."));
        return;
      }

      let dados;
      try {
        dados = JSON.parse(Buffer.concat(partes).toString("utf8"));
      } catch (erro) {
        reject(criarErro(400, "O corpo da requisição não contém um JSON válido."));
        return;
      }

      if (dados === null || typeof dados !== "object" || Array.isArray(dados)) {
        reject(criarErro(400, "O JSON enviado deve ser um objeto."));
        return;
      }

      resolve(dados);
    });

    requisicao.on("aborted", () => {
      reject(criarErro(400, "A requisição foi interrompida antes do envio completo."));
    });

    requisicao.on("error", (erro) => {
      reject(criarErro(400, `Não foi possível ler o corpo da requisição. ${erro.message}`));
    });
  });
}

function dentroDaPasta(pasta, arquivo) {
  const relativo = path.relative(pasta, arquivo);
  return relativo === "" || (
    relativo !== ".." &&
    !relativo.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relativo)
  );
}

function localizarArquivoEstatico(caminhoUrl) {
  let caminho;
  try {
    caminho = decodeURIComponent(caminhoUrl);
  } catch (erro) {
    return null;
  }

  if (caminho.includes("\\") || caminho.includes("\0")) {
    return null;
  }

  if (caminho === "/") {
    return {
      arquivo: path.join(RAIZ, "index.html"),
      pastaPermitida: RAIZ,
      pastaRelativa: "",
      extensoesPermitidas: new Set([".html"])
    };
  }

  const relativo = caminho.slice(1);
  const partes = relativo.split("/");
  if (partes.some((parte) => parte === "" || parte === "." || parte === "..")) {
    return null;
  }

  if (partes.length === 1 && path.extname(partes[0]).toLowerCase() === ".html") {
    return {
      arquivo: path.resolve(RAIZ, partes[0]),
      pastaPermitida: RAIZ,
      pastaRelativa: "",
      extensoesPermitidas: new Set([".html"])
    };
  }

  const pasta = partes[0];
  const extensoesPermitidas = EXTENSOES_POR_PASTA[pasta];
  const extensao = path.extname(partes[partes.length - 1]).toLowerCase();
  if (!extensoesPermitidas || !extensoesPermitidas.has(extensao)) {
    return null;
  }

  return {
    arquivo: path.resolve(RAIZ, ...partes),
    pastaPermitida: path.join(RAIZ, pasta),
    pastaRelativa: pasta,
    extensoesPermitidas
  };
}

async function enviarArquivoEstatico(resposta, arquivo) {
  try {
    const raizReal = await fs.promises.realpath(RAIZ);
    const pastaReal = await fs.promises.realpath(arquivo.pastaPermitida);
    const pastaEsperada = arquivo.pastaRelativa
      ? path.join(raizReal, arquivo.pastaRelativa)
      : raizReal;

    if (path.relative(pastaEsperada, pastaReal) !== "") {
      resposta.writeHead(404);
      resposta.end("Arquivo não encontrado.");
      return;
    }

    const caminhoReal = await fs.promises.realpath(arquivo.arquivo);
    const extensaoReal = path.extname(caminhoReal).toLowerCase();
    if (
      !dentroDaPasta(pastaEsperada, caminhoReal) ||
      !arquivo.extensoesPermitidas.has(extensaoReal) ||
      (!arquivo.pastaRelativa && path.dirname(caminhoReal) !== pastaEsperada)
    ) {
      resposta.writeHead(404);
      resposta.end("Arquivo não encontrado.");
      return;
    }

    const conteudo = await fs.promises.readFile(caminhoReal);
    resposta.writeHead(200, {
      "Content-Type": TIPOS_MIME[extensaoReal],
      "Content-Length": conteudo.length,
      "X-Content-Type-Options": "nosniff"
    });
    resposta.end(conteudo);
  } catch (erro) {
    if (erro.code === "ENOENT" || erro.code === "ENOTDIR") {
      resposta.writeHead(404);
      resposta.end("Arquivo não encontrado.");
      return;
    }

    console.error("Erro ao entregar arquivo estático:", erro.message);
    resposta.writeHead(500);
    resposta.end("Não foi possível entregar o arquivo.");
  }
}

async function tratarApi(requisicao, resposta, url) {
  try {
    if (url.pathname === "/api/inscricoes" && requisicao.method === "GET") {
      enviarJson(resposta, 200, await lerInscricoes());
      return;
    }

    if (url.pathname === "/api/inscricoes" && requisicao.method === "POST") {
      const tipoConteudo = String(requisicao.headers["content-type"] || "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (tipoConteudo !== "application/json") {
        requisicao.resume();
        throw criarErro(415, "Envie o conteúdo com Content-Type: application/json.");
      }

      const dados = await lerCorpoJson(requisicao);
      const registro = await executarEmSequencia(async () => {
        const inscricoes = await lerInscricoes();
        const novaInscricao = {
          ...dados,
          id: `inscricao-${crypto.randomBytes(16).toString("hex")}`,
          criadoEm: new Date().toISOString()
        };
        await gravarInscricoes([...inscricoes, novaInscricao]);
        return novaInscricao;
      });

      enviarJson(resposta, 201, registro);
      return;
    }

    const rotaExcluir = url.pathname.match(/^\/api\/inscricoes\/([^/]+)$/);
    if (rotaExcluir && requisicao.method === "DELETE") {
      let id;
      try {
        id = decodeURIComponent(rotaExcluir[1]);
      } catch (erro) {
        throw criarErro(400, "O identificador da inscrição não é válido.");
      }

      const excluida = await executarEmSequencia(async () => {
        const inscricoes = await lerInscricoes();
        const restantes = inscricoes.filter((inscricao) => inscricao.id !== id);
        if (restantes.length === inscricoes.length) {
          return false;
        }

        await gravarInscricoes(restantes);
        return true;
      });

      if (!excluida) {
        enviarJson(resposta, 404, { erro: "Inscrição não encontrada." });
        return;
      }

      enviarJson(resposta, 200, { mensagem: "Inscrição excluída." });
      return;
    }

    if (url.pathname === "/api/inscricoes" || url.pathname.startsWith("/api/inscricoes/")) {
      requisicao.resume();
      enviarJson(resposta, 405, { erro: "Método não permitido para esta rota." });
      return;
    }

    requisicao.resume();
    enviarJson(resposta, 404, { erro: "Rota da API não encontrada." });
  } catch (erro) {
    if (erro.status >= 500 || !erro.status) {
      console.error("Erro na API de inscrições:", erro.message);
    }

    enviarJson(resposta, erro.status || 500, {
      erro: erro.message || "Ocorreu um erro ao processar a requisição."
    });
  }
}

const servidor = http.createServer(async (requisicao, resposta) => {
  let url;
  try {
    url = new URL(requisicao.url, `http://${HOST}:${PORTA}`);
  } catch (erro) {
    requisicao.resume();
    enviarJson(resposta, 400, { erro: "O endereço da requisição não é válido." });
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    await tratarApi(requisicao, resposta, url);
    return;
  }

  if (requisicao.method !== "GET") {
    requisicao.resume();
    resposta.writeHead(405, { Allow: "GET" });
    resposta.end("Método não permitido.");
    return;
  }

  const arquivo = localizarArquivoEstatico(url.pathname);
  if (!arquivo) {
    requisicao.resume();
    resposta.writeHead(404);
    resposta.end("Arquivo não encontrado.");
    return;
  }

  await enviarArquivoEstatico(resposta, arquivo);
});

servidor.listen(PORTA, HOST, () => {
  console.log(`Servidor disponível em http://${HOST}:${PORTA}`);
});

servidor.on("error", (erro) => {
  console.error(`Não foi possível iniciar o servidor. ${erro.message}`);
  process.exitCode = 1;
});
