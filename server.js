const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const HOST = "127.0.0.1";
const PORTA = 3000;
const RAIZ = __dirname;
const ARQUIVO_ENV = path.join(RAIZ, ".env");
if (fs.existsSync(ARQUIVO_ENV)) {
  process.loadEnvFile(ARQUIVO_ENV);
}

const PASTA_DADOS = path.join(RAIZ, "data");
const ARQUIVO_INSCRICOES = path.join(PASTA_DADOS, "inscricoes.json");
const ARQUIVO_USUARIOS = path.join(PASTA_DADOS, "usuarios.json");
const ARQUIVO_SESSOES = path.join(PASTA_DADOS, "sessoes.json");
const ADMIN_USUARIO = process.env.ADMIN_USUARIO || "admin";
const ADMIN_SENHA = process.env.ADMIN_SENHA;
const NOME_COOKIE_SESSAO = "esmiv_sessao";
const DURACAO_SESSAO_MS = 30 * 60 * 1000;
const DURACAO_SESSAO_SEGUNDOS = DURACAO_SESSAO_MS / 1000;
const TAMANHO_MAXIMO = 1024 * 1024;
const sessoes = new Map();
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

if (!ADMIN_SENHA) {
  console.warn("ADMIN_SENHA não está definida; o login administrativo será recusado.");
}

function enviarJson(resposta, status, dados, cabecalhos = {}) {
  resposta.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...cabecalhos,
    "X-Content-Type-Options": "nosniff"
  });
  resposta.end(JSON.stringify(dados));
}

function criarErro(status, mensagem) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

function validarTipoJson(requisicao) {
  const tipoConteudo = String(requisicao.headers["content-type"] || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (tipoConteudo !== "application/json") {
    requisicao.resume();
    throw criarErro(415, "Envie o conteúdo com Content-Type: application/json.");
  }
}

function compararSegredo(valor, esperado) {
  const valorRecebido = crypto.createHash("sha256").update(valor, "utf8").digest();
  const valorEsperado = crypto.createHash("sha256").update(esperado, "utf8").digest();
  return crypto.timingSafeEqual(valorRecebido, valorEsperado);
}

function lerCookie(requisicao, nome) {
  const cookies = String(requisicao.headers.cookie || "").split(";");
  for (const cookie of cookies) {
    const separador = cookie.indexOf("=");
    if (separador === -1) {
      continue;
    }

    const nomeCookie = cookie.slice(0, separador).trim();
    if (nomeCookie === nome) {
      return cookie.slice(separador + 1).trim();
    }
  }

  return "";
}

function hashTokenSessao(token) {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

function limparSessoesExpiradas() {
  const agora = Date.now();
  for (const [tokenHash, sessao] of sessoes) {
    if (sessao.expiraEm <= agora) {
      sessoes.delete(tokenHash);
    }
  }
}

function obterSessao(requisicao) {
  limparSessoesExpiradas();
  const token = lerCookie(requisicao, NOME_COOKIE_SESSAO);
  return token ? sessoes.get(hashTokenSessao(token)) || null : null;
}

function exigirSessao(requisicao, resposta, papel) {
  const sessao = obterSessao(requisicao);
  if (!sessao) {
    enviarJson(resposta, 401, { erro: "Sessão inválida ou expirada." });
    return null;
  }

  if (papel && sessao.papel !== papel) {
    enviarJson(resposta, 403, { erro: "Acesso permitido somente à administração." });
    return null;
  }

  return sessao;
}

function cookieSessao(token, expiraEm) {
  return [
    `${NOME_COOKIE_SESSAO}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${DURACAO_SESSAO_SEGUNDOS}`,
    `Expires=${new Date(expiraEm).toUTCString()}`
  ].join("; ");
}

function cookieSessaoExpirada() {
  return [
    `${NOME_COOKIE_SESSAO}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT"
  ].join("; ");
}

async function criarSessao(papel, usuarioId, nome) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiraEm = Date.now() + DURACAO_SESSAO_MS;
  const tokenHash = hashTokenSessao(token);
  const sessao = { papel, usuarioId, nome, expiraEm };

  await executarEmSequencia(async () => {
    limparSessoesExpiradas();
    const sessoesNovas = new Map(sessoes);
    sessoesNovas.set(tokenHash, sessao);
    await gravarSessoes(sessoesNovas);
    substituirSessoes(sessoesNovas);
  });

  return { token, expiraEm };
}

function substituirSessoes(sessoesNovas) {
  sessoes.clear();
  for (const [tokenHash, sessao] of sessoesNovas) {
    sessoes.set(tokenHash, sessao);
  }
}

async function removerSessao(token) {
  if (!token) {
    return;
  }

  await executarEmSequencia(async () => {
    const tokenHash = hashTokenSessao(token);
    if (!sessoes.has(tokenHash)) {
      return;
    }

    const sessoesNovas = new Map(sessoes);
    sessoesNovas.delete(tokenHash);
    await gravarSessoes(sessoesNovas);
    substituirSessoes(sessoesNovas);
  });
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

async function lerListaJson(arquivo, descricao) {
  let conteudo;
  try {
    conteudo = await fs.promises.readFile(arquivo, "utf8");
  } catch (erro) {
    if (erro.code === "ENOENT") {
      return [];
    }

    throw new Error(`Não foi possível ler o arquivo de ${descricao}. ${erro.message}`);
  }

  let registros;
  try {
    registros = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error(`O arquivo de ${descricao} contém JSON inválido e não foi alterado.`);
  }

  if (!Array.isArray(registros) || registros.some((registro) => (
    registro === null || typeof registro !== "object" || Array.isArray(registro)
  ))) {
    throw new Error(`O arquivo de ${descricao} deve conter uma lista válida.`);
  }

  return registros;
}

async function lerInscricoes() {
  return lerListaJson(ARQUIVO_INSCRICOES, "inscrições");
}

async function lerUsuarios() {
  const usuarios = await lerListaJson(ARQUIVO_USUARIOS, "usuários");
  const usuarioInvalido = usuarios.some((usuario) => {
    return (
      typeof usuario.id !== "string" ||
      typeof usuario.nome !== "string" ||
      typeof usuario.email !== "string" ||
      !emailValido(emailNormalizado(usuario.email)) ||
      usuario.papel !== "user" ||
      typeof usuario.senhaSal !== "string" ||
      !/^[0-9a-f]{32}$/i.test(usuario.senhaSal) ||
      typeof usuario.senhaHash !== "string" ||
      !/^[0-9a-f]{128}$/i.test(usuario.senhaHash)
    );
  });

  if (usuarioInvalido) {
    throw new Error("O arquivo data/usuarios.json contém contas inválidas e não foi alterado.");
  }
  return usuarios;
}

async function renomearArquivo(temporario, destino) {
  for (let tentativa = 1; tentativa <= 3; tentativa += 1) {
    try {
      await fs.promises.rename(temporario, destino);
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

async function gravarJsonAtomico(arquivo, registros, descricao) {
  const pasta = path.dirname(arquivo);
  const nomeTemporario = `${path.basename(arquivo, ".json")}-${crypto.randomBytes(8).toString("hex")}.tmp`;
  const temporario = path.join(pasta, nomeTemporario);
  const conteudo = `${JSON.stringify(registros, null, 2)}\n`;

  try {
    await fs.promises.mkdir(pasta, { recursive: true });
    await fs.promises.writeFile(temporario, conteudo, {
      encoding: "utf8",
      flag: "wx"
    });
    await renomearArquivo(temporario, arquivo);
  } catch (erro) {
    try {
      await fs.promises.unlink(temporario);
    } catch (erroLimpeza) {
      if (erroLimpeza.code !== "ENOENT") {
        console.error("Não foi possível remover o arquivo temporário:", erroLimpeza.message);
      }
    }

    throw new Error(`Não foi possível salvar o arquivo de ${descricao}. ${erro.message}`);
  }
}

async function gravarInscricoes(inscricoes) {
  return gravarJsonAtomico(ARQUIVO_INSCRICOES, inscricoes, "inscrições");
}

async function gravarUsuarios(usuarios) {
  return gravarJsonAtomico(ARQUIVO_USUARIOS, usuarios, "usuários");
}

function serializarSessoes(sessoesParaGravar) {
  return Array.from(sessoesParaGravar, ([tokenHash, sessao]) => ({
    tokenHash,
    ...sessao
  }));
}

async function gravarSessoes(sessoesParaGravar) {
  return gravarJsonAtomico(
    ARQUIVO_SESSOES,
    serializarSessoes(sessoesParaGravar),
    "sessões"
  );
}

async function carregarSessoes() {
  const registros = await lerListaJson(ARQUIVO_SESSOES, "sessões");
  const sessoesCarregadas = new Map();
  const agora = Date.now();

  for (const registro of registros) {
    const registroInvalido = (
      typeof registro.tokenHash !== "string" ||
      !/^[0-9a-f]{64}$/.test(registro.tokenHash) ||
      !["admin", "user"].includes(registro.papel) ||
      (registro.papel === "admin" && registro.usuarioId !== null) ||
      (registro.papel === "user" && typeof registro.usuarioId !== "string") ||
      typeof registro.nome !== "string" ||
      !Number.isSafeInteger(registro.expiraEm)
    );

    if (registroInvalido || sessoesCarregadas.has(registro.tokenHash)) {
      throw new Error("O arquivo data/sessoes.json contém sessões inválidas e não foi alterado.");
    }

    if (registro.expiraEm > agora) {
      const { tokenHash, ...sessao } = registro;
      sessoesCarregadas.set(tokenHash, sessao);
    }
  }

  substituirSessoes(sessoesCarregadas);
  if (sessoesCarregadas.size !== registros.length) {
    await gravarSessoes(sessoesCarregadas);
  }
}

function gerarHashSenha(senha, sal) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(senha, sal, 64, (erro, chave) => {
      if (erro) {
        reject(erro);
        return;
      }

      resolve(chave);
    });
  });
}

async function verificarSenhaUsuario(senha, usuario) {
  if (
    typeof usuario.senhaSal !== "string" ||
    !/^[0-9a-f]{32}$/i.test(usuario.senhaSal) ||
    typeof usuario.senhaHash !== "string" ||
    !/^[0-9a-f]{128}$/i.test(usuario.senhaHash)
  ) {
    return false;
  }

  const sal = Buffer.from(usuario.senhaSal, "hex");
  const hashEsperado = Buffer.from(usuario.senhaHash, "hex");
  const hashRecebido = await gerarHashSenha(senha, sal);
  return crypto.timingSafeEqual(hashRecebido, hashEsperado);
}

function emailNormalizado(email) {
  return email.trim().toLowerCase();
}

function emailValido(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validarCadastro(dados) {
  if (typeof dados.nome !== "string" || dados.nome.trim().length < 2 || dados.nome.trim().length > 100) {
    throw criarErro(400, "Informe um nome com 2 a 100 caracteres.");
  }

  if (typeof dados.email !== "string") {
    throw criarErro(400, "Informe um e-mail válido.");
  }
  const email = emailNormalizado(dados.email);
  if (!emailValido(email)) {
    throw criarErro(400, "Informe um e-mail válido.");
  }
  if (email === emailNormalizado(ADMIN_USUARIO)) {
    throw criarErro(409, "Este e-mail está reservado para a conta administrativa.");
  }

  if (typeof dados.senha !== "string" || dados.senha.length < 8 || dados.senha.length > 128) {
    throw criarErro(400, "A senha deve ter entre 8 e 128 caracteres.");
  }

  return { nome: dados.nome.trim(), email, senha: dados.senha };
}

function validarDadosConta(dados) {
  if (typeof dados.nome !== "string" || dados.nome.trim().length < 2 || dados.nome.trim().length > 100) {
    throw criarErro(400, "Informe um nome com 2 a 100 caracteres.");
  }

  if (typeof dados.email !== "string") {
    throw criarErro(400, "Informe um e-mail válido.");
  }

  const email = emailNormalizado(dados.email);
  if (!emailValido(email)) {
    throw criarErro(400, "Informe um e-mail válido.");
  }
  if (email === emailNormalizado(ADMIN_USUARIO)) {
    throw criarErro(409, "Este e-mail está reservado para a conta administrativa.");
  }

  return { nome: dados.nome.trim(), email };
}

function usuarioPublico(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    criadoEm: usuario.criadoEm
  };
}

async function criarUsuarioComSenha(dados) {
  return executarEmSequencia(async () => {
    const usuarios = await lerUsuarios();
    if (usuarios.some((usuario) => emailNormalizado(usuario.email) === dados.email)) {
      throw criarErro(409, "Já existe uma conta com este e-mail.");
    }

    const senhaSal = crypto.randomBytes(16);
    const senhaHash = await gerarHashSenha(dados.senha, senhaSal);
    const usuario = {
      id: `usuario-${crypto.randomBytes(16).toString("hex")}`,
      nome: dados.nome,
      email: dados.email,
      senhaSal: senhaSal.toString("hex"),
      senhaHash: senhaHash.toString("hex"),
      papel: "user",
      criadoEm: new Date().toISOString()
    };
    await gravarUsuarios([...usuarios, usuario]);
    return usuario;
  });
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
      arquivo: path.join(RAIZ, "login.html"),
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

function ehRotaAdmin(caminhoUrl) {
  try {
    return decodeURIComponent(caminhoUrl).toLowerCase() === "/admin.html";
  } catch (erro) {
    return false;
  }
}

function ehRotaConta(caminhoUrl) {
  try {
    return decodeURIComponent(caminhoUrl).toLowerCase() === "/conta.html";
  } catch (erro) {
    return false;
  }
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
      "Cache-Control": [".html", ".css", ".js"].includes(extensaoReal)
        ? "no-store"
        : "public, max-age=3600",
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

function responderRedirecionamento(resposta, destino) {
  resposta.writeHead(302, {
    Location: destino,
    "Cache-Control": "no-store"
  });
  resposta.end();
}

async function tratarApi(requisicao, resposta, url) {
  try {
    if (url.pathname === "/api/login" && requisicao.method === "POST") {
      validarTipoJson(requisicao);
      const credenciais = await lerCorpoJson(requisicao);
      if (typeof credenciais.identificador !== "string" || typeof credenciais.senha !== "string") {
        throw criarErro(400, "Informe e-mail ou usuário e senha como texto.");
      }

      const identificador = credenciais.identificador.trim();
      const adminIdentificado = compararSegredo(identificador, ADMIN_USUARIO);
      if (adminIdentificado && !ADMIN_SENHA) {
        throw criarErro(503, "Login administrativo indisponível: configure ADMIN_SENHA no servidor.");
      }

      const senhaAdminValida = ADMIN_SENHA
        ? compararSegredo(credenciais.senha, ADMIN_SENHA)
        : false;
      if (adminIdentificado && senhaAdminValida) {
        const sessao = await criarSessao("admin", null, ADMIN_USUARIO);
        enviarJson(resposta, 200, { papel: "admin", nome: ADMIN_USUARIO }, {
          "Set-Cookie": cookieSessao(sessao.token, sessao.expiraEm)
        });
        return;
      }

      const usuarios = await lerUsuarios();
      const email = emailNormalizado(identificador);
      const usuario = usuarios.find((item) => emailNormalizado(item.email) === email);
      const senhaValida = usuario && await verificarSenhaUsuario(credenciais.senha, usuario);
      if (!senhaValida) {
        throw criarErro(401, "E-mail/usuário ou senha incorretos.");
      }

      const sessao = await criarSessao("user", usuario.id, usuario.nome);
      enviarJson(resposta, 200, { papel: "user", nome: usuario.nome }, {
        "Set-Cookie": cookieSessao(sessao.token, sessao.expiraEm)
      });
      return;
    }

    if (url.pathname === "/api/cadastro" && requisicao.method === "POST") {
      validarTipoJson(requisicao);
      const dados = validarCadastro(await lerCorpoJson(requisicao));
      const usuario = await criarUsuarioComSenha(dados);
      const sessao = await criarSessao("user", usuario.id, usuario.nome);
      enviarJson(resposta, 201, {
        papel: "user",
        usuario: usuarioPublico(usuario)
      }, {
        "Set-Cookie": cookieSessao(sessao.token, sessao.expiraEm)
      });
      return;
    }

    if (url.pathname === "/api/logout" && requisicao.method === "POST") {
      requisicao.resume();
      await removerSessao(lerCookie(requisicao, NOME_COOKIE_SESSAO));
      enviarJson(resposta, 200, { mensagem: "Sessão encerrada." }, {
        "Set-Cookie": cookieSessaoExpirada()
      });
      return;
    }

    if (url.pathname === "/api/sessao" && requisicao.method === "GET") {
      const sessao = obterSessao(requisicao);
      enviarJson(resposta, 200, {
        autenticado: Boolean(sessao),
        papel: sessao ? sessao.papel : null,
        nome: sessao ? sessao.nome : null
      });
      return;
    }

    if (url.pathname === "/api/conta" && requisicao.method === "GET") {
      const sessao = exigirSessao(requisicao, resposta, "user");
      if (!sessao) {
        return;
      }

      const usuarios = await lerUsuarios();
      const usuario = usuarios.find((item) => item.id === sessao.usuarioId);
      if (!usuario) {
        throw criarErro(401, "A conta desta sessão não está mais disponível.");
      }

      enviarJson(resposta, 200, usuarioPublico(usuario));
      return;
    }

    if (url.pathname === "/api/conta" && requisicao.method === "PATCH") {
      const sessao = exigirSessao(requisicao, resposta, "user");
      if (!sessao) {
        requisicao.resume();
        return;
      }

      validarTipoJson(requisicao);
      const dados = validarDadosConta(await lerCorpoJson(requisicao));
      const tokenAtualHash = hashTokenSessao(
        lerCookie(requisicao, NOME_COOKIE_SESSAO)
      );
      const usuarioAtualizado = await executarEmSequencia(async () => {
        const usuarios = await lerUsuarios();
        const indice = usuarios.findIndex((usuario) => usuario.id === sessao.usuarioId);
        if (indice === -1) {
          throw criarErro(401, "A conta desta sessão não está mais disponível.");
        }
        if (usuarios.some((usuario, posicao) => (
          posicao !== indice && emailNormalizado(usuario.email) === dados.email
        ))) {
          throw criarErro(409, "Já existe uma conta com este e-mail.");
        }

        const atualizado = {
          ...usuarios[indice],
          nome: dados.nome,
          email: dados.email
        };
        usuarios[indice] = atualizado;
        await gravarUsuarios(usuarios);

        const sessaoAtualizada = sessoes.get(tokenAtualHash);
        if (sessaoAtualizada && sessaoAtualizada.expiraEm > Date.now()) {
          const sessoesNovas = new Map(sessoes);
          sessoesNovas.set(tokenAtualHash, {
            ...sessaoAtualizada,
            nome: atualizado.nome
          });
          await gravarSessoes(sessoesNovas);
          substituirSessoes(sessoesNovas);
        }

        return atualizado;
      });

      sessao.nome = usuarioAtualizado.nome;
      enviarJson(resposta, 200, usuarioPublico(usuarioAtualizado));
      return;
    }

    if (url.pathname === "/api/conta/senha" && requisicao.method === "POST") {
      const sessao = exigirSessao(requisicao, resposta, "user");
      if (!sessao) {
        requisicao.resume();
        return;
      }

      validarTipoJson(requisicao);
      const dados = await lerCorpoJson(requisicao);
      if (
        typeof dados.senhaAtual !== "string" ||
        dados.senhaAtual.length === 0 ||
        dados.senhaAtual.length > 128
      ) {
        throw criarErro(400, "Informe sua senha atual.");
      }
      if (
        typeof dados.novaSenha !== "string" ||
        dados.novaSenha.length < 8 ||
        dados.novaSenha.length > 128
      ) {
        throw criarErro(400, "A nova senha deve ter entre 8 e 128 caracteres.");
      }

      const tokenAtualHash = hashTokenSessao(
        lerCookie(requisicao, NOME_COOKIE_SESSAO)
      );
      const usuarioAtualizado = await executarEmSequencia(async () => {
        const usuarios = await lerUsuarios();
        const indice = usuarios.findIndex((usuario) => usuario.id === sessao.usuarioId);
        if (indice === -1) {
          throw criarErro(401, "A conta desta sessão não está mais disponível.");
        }

        const usuario = usuarios[indice];
        if (!await verificarSenhaUsuario(dados.senhaAtual, usuario)) {
          throw criarErro(400, "A senha atual está incorreta.");
        }

        const senhaSal = crypto.randomBytes(16);
        const senhaHash = await gerarHashSenha(dados.novaSenha, senhaSal);
        const atualizado = {
          ...usuario,
          senhaSal: senhaSal.toString("hex"),
          senhaHash: senhaHash.toString("hex")
        };
        usuarios[indice] = atualizado;

        const sessoesNovas = new Map(sessoes);
        for (const [tokenHash, outraSessao] of sessoesNovas) {
          if (tokenHash !== tokenAtualHash && outraSessao.usuarioId === atualizado.id) {
            sessoesNovas.delete(tokenHash);
          }
        }

        if (sessoesNovas.size !== sessoes.size) {
          await gravarSessoes(sessoesNovas);
          substituirSessoes(sessoesNovas);
        }

        await gravarUsuarios(usuarios);
        return atualizado;
      });

      enviarJson(resposta, 200, { mensagem: "Senha alterada." });
      return;
    }

    if (url.pathname === "/api/inscricoes" && requisicao.method === "GET") {
      if (!exigirSessao(requisicao, resposta, "admin")) {
        return;
      }

      enviarJson(resposta, 200, await lerInscricoes());
      return;
    }

    if (url.pathname === "/api/usuarios" && requisicao.method === "GET") {
      if (!exigirSessao(requisicao, resposta, "admin")) {
        return;
      }

      const usuarios = await lerUsuarios();
      enviarJson(resposta, 200, usuarios.map(usuarioPublico));
      return;
    }

    if (url.pathname === "/api/inscricoes" && requisicao.method === "POST") {
      validarTipoJson(requisicao);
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
      if (!exigirSessao(requisicao, resposta, "admin")) {
        return;
      }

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

    if (
      url.pathname === "/api/inscricoes" ||
      url.pathname.startsWith("/api/inscricoes/") ||
      ["/api/usuarios", "/api/cadastro", "/api/conta", "/api/conta/senha"].includes(url.pathname)
    ) {
      requisicao.resume();
      enviarJson(resposta, 405, { erro: "Método não permitido para esta rota." });
      return;
    }

    if (["/api/login", "/api/logout", "/api/sessao"].includes(url.pathname)) {
      requisicao.resume();
      enviarJson(resposta, 405, { erro: "Método não permitido para esta rota." });
      return;
    }

    requisicao.resume();
    enviarJson(resposta, 404, { erro: "Rota da API não encontrada." });
  } catch (erro) {
    if (erro.status >= 500 || !erro.status) {
      console.error("Erro na API:", erro.message);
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

  if (ehRotaAdmin(url.pathname)) {
    const sessao = obterSessao(requisicao);
    if (!sessao) {
      responderRedirecionamento(resposta, "/");
      return;
    }
    if (sessao.papel !== "admin") {
      responderRedirecionamento(resposta, "/index.html");
      return;
    }
  }

  if (ehRotaConta(url.pathname)) {
    const sessao = obterSessao(requisicao);
    if (!sessao) {
      responderRedirecionamento(resposta, "/");
      return;
    }
    if (sessao.papel !== "user") {
      responderRedirecionamento(resposta, "/admin.html");
      return;
    }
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

servidor.on("error", (erro) => {
  console.error(`Não foi possível iniciar o servidor. ${erro.message}`);
  process.exitCode = 1;
});

async function iniciarServidor() {
  await carregarSessoes();
  servidor.listen(PORTA, HOST, () => {
    console.log(`Servidor disponível em http://${HOST}:${PORTA}`);
  });
}

iniciarServidor().catch((erro) => {
  console.error(`Não foi possível carregar as sessões. ${erro.message}`);
  process.exitCode = 1;
});
