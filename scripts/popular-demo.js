const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const pastaDados = path.join(raiz, "data");
const arquivoInscricoes = path.join(pastaDados, "inscricoes.json");
const prefixoDemo = "inscricao-demo-";
const semente = 340034;
const inicioDatas = Date.UTC(2026, 10, 10);
const totalDias = 23;
const totalDemo = 36;

const nomesParticipantes = [
  "Ana Clara Barbosa",
  "João Pedro Ferreira",
  "Maria Eduarda Nogueira",
  "Lucas Gabriel da Silva",
  "Beatriz Almeida Costa",
  "Rafael Henrique Moreira",
  "Camila Rodrigues Lima",
  "Matheus Oliveira Santos",
  "Isabela Martins Pereira",
  "Gabriel Souza Carvalho",
  "Larissa Andrade Ribeiro",
  "Felipe Araújo Gomes",
  "Mariana Costa Freitas",
  "Gustavo Mendes Alves",
  "Letícia Ferreira Castro",
  "Bruno Lima Monteiro",
  "Vitória Barros Melo",
  "Daniel Correia Batista",
  "Amanda Rocha Fernandes",
  "Pedro Henrique Cardoso",
  "Júlia Carvalho Reis",
  "Vinícius Teixeira Lopes",
  "Ester Farias Oliveira",
  "Caio Henrique Dantas",
  "Natália Campos Azevedo",
  "Samuel Macedo Torres",
  "Helena Queiroz Braga",
  "André Luiz Peixoto",
  "Luana Cavalcante Moraes",
  "Igor Monteiro Dias",
  "Sofia Pacheco Freire",
  "Thiago Alves Correia",
  "Rebeca Martins Lacerda",
  "Eduardo Castro Tavares",
  "Priscila Nunes Barros",
  "Renan Vieira Machado"
];
const nomesResponsaveis = [
  "Antônio Carlos de Souza",
  "Sandra Maria Ribeiro",
  "Francisco José Almeida",
  "Rita de Cássia Gomes",
  "José Roberto Carvalho",
  "Marta Helena Ferreira",
  "Paulo César Nascimento",
  "Cláudia Regina Martins",
  "Luiz Fernando Oliveira",
  "Márcia Aparecida Costa",
  "Carlos Alberto Pereira",
  "Fátima Cristina Alves",
  "Roberto Carlos Mendes",
  "Eliane Maria Lopes",
  "José Augusto Barbosa",
  "Vera Lúcia Fernandes",
  "Antônio Marcos Batista",
  "Rosa Maria Monteiro",
  "Francisco das Chagas Lima",
  "Maria do Socorro Rocha",
  "Pedro Paulo Correia",
  "Ana Lúcia Andrade",
  "João Batista Teixeira",
  "Tereza Cristina Freitas"
];
const nomesPastores = [
  "Marcos Antônio Lopes",
  "João Batista Almeida",
  "Paulo Sérgio Monteiro",
  "Carlos Eduardo Ferreira",
  "André Luiz Carvalho",
  "Roberto Lima Costa",
  "Rogério Alves Santos",
  "Fábio Henrique Barros"
];
const nomesContatosEmergencia = [
  "Patrícia Silva Menezes",
  "Ricardo Gomes Duarte",
  "Aline Costa Nascimento",
  "Marcelo Alves Ribeiro",
  "Sônia Maria Batista",
  "Alexandre Lima Freitas",
  "Juliana Rocha Pereira",
  "Fernando Souza Martins",
  "Débora Cristina Lopes",
  "Wesley Carvalho Nunes",
  "Mônica Andrade Castro",
  "Renato Ferreira Melo",
  "Elaine Barros Cardoso",
  "Sérgio Oliveira Dantas",
  "Vanessa Ribeiro Azevedo",
  "Marcelo Teixeira Braga",
  "Cristiane Santos Peixoto",
  "Ronaldo Mendes Tavares"
];
const escolaridades = [
  "Ensino fundamental incompleto",
  "Ensino fundamental completo",
  "Ensino médio incompleto",
  "Ensino médio completo",
  "Ensino superior incompleto",
  "Ensino superior completo",
  "Pós-graduação"
];
const cidades = [
  { cidade: "Fortaleza", estado: "CE" },
  { cidade: "Canindé", estado: "CE" },
  { cidade: "Crateús", estado: "CE" },
  { cidade: "Iguatu", estado: "CE" },
  { cidade: "Sobral", estado: "CE" },
  { cidade: "Russas", estado: "CE" },
  { cidade: "Tauá", estado: "CE" },
  { cidade: "Juazeiro do Norte", estado: "CE" },
  { cidade: "Teresina", estado: "PI" },
  { cidade: "Mossoró", estado: "RN" },
  { cidade: "Patos", estado: "PB" },
  { cidade: "Caruaru", estado: "PE" }
];

let estadoAleatorio = semente;

function aleatorio(maximo) {
  estadoAleatorio = (estadoAleatorio * 48271) % 2147483647;
  return estadoAleatorio % maximo;
}

function escolher(lista) {
  return lista[aleatorio(lista.length)];
}

function digitoCpf(base) {
  let soma = 0;
  for (let indice = 0; indice < base.length; indice += 1) {
    soma += Number(base[indice]) * (base.length + 1 - indice);
  }
  return ((soma * 10) % 11) % 10;
}

function cpfValido(cpf) {
  return cpf.length === 11 &&
    !/^(\d)\1{10}$/.test(cpf) &&
    digitoCpf(cpf.slice(0, 9)) === Number(cpf[9]) &&
    digitoCpf(cpf.slice(0, 10)) === Number(cpf[10]);
}

function criarCpf(cpfsUsados) {
  let cpf;
  do {
    let base = "";
    for (let indice = 0; indice < 9; indice += 1) {
      base += aleatorio(10);
    }
    const dezDigitos = base + digitoCpf(base);
    cpf = dezDigitos + digitoCpf(dezDigitos);
  } while (!cpfValido(cpf) || cpfsUsados.has(cpf));
  cpfsUsados.add(cpf);
  return cpf;
}

function criarData(indice) {
  const data = new Date(inicioDatas);
  const diasDepoisDoInicio = Math.floor((indice * totalDias) / totalDemo);
  data.setUTCDate(data.getUTCDate() + diasDepoisDoInicio);
  data.setUTCHours(aleatorio(24), aleatorio(60), aleatorio(60));
  return data.toISOString();
}

function criarInscricoesDemo() {
  const cpfsUsados = new Set();
  return Array.from({ length: totalDemo }, (_, indice) => {
    const nome = nomesParticipantes[indice];
    const cidade = indice < 24 ? { cidade: "Quixadá", estado: "CE" } : cidades[indice - 24];
    const numero = String(indice + 1).padStart(3, "0");
    const whatsapp = `8899${String(indice + 1).padStart(7, "0")}`;
    const registro = {
      id: `${prefixoDemo}${numero}`,
      criadoEm: criarData(indice),
      nome,
      nascimento: `${1971 + (indice % 30)}-${String(1 + (indice % 12)).padStart(2, "0")}-${String(1 + (indice % 27)).padStart(2, "0")}`,
      cpf: criarCpf(cpfsUsados),
      email: `participante${numero}@exemplo.com`,
      whatsapp,
      instagram: `@demo${numero}`,
      genero: indice % 2 === 0 ? "Masculino" : "Feminino",
      estadoCivil: indice < 21 ? "Solteiro(a)" : indice < 29 ? "Casado(a)" : "Namorando",
      escolaridade: escolher(escolaridades),
      profissao: escolher(["Educador(a)", "Comerciante", "Estudante", "Artesão(ã)", "Agricultor(a)", "Autônomo(a)"]),
      temFilhos: indice % 3 === 0 ? "Sim" : "Não",
      participouAntes: indice % 3 === 0 || indice % 4 === 0 ? "Sim" : "Não",
      logradouro: `Rua Fictícia ${indice + 1}`,
      complemento: indice % 3 === 0 ? `Casa ${indice + 1}` : "",
      bairro: escolher(["Centro", "Planalto", "Campo Novo", "São João", "Jardim Demo"]),
      estado: cidade.estado,
      cidade: cidade.cidade,
      nomeResponsavel1: nomesResponsaveis[(indice * 2) % nomesResponsaveis.length],
      nomeResponsavel2: nomesResponsaveis[(indice * 2 + 1) % nomesResponsaveis.length],
      tempoConversao: `${1 + (indice % 12)} anos`,
      igreja: `Comunidade Fictícia ${1 + (indice % 6)}`,
      tempoIgreja: `${1 + (indice % 10)} anos`,
      pastor: nomesPastores[indice % nomesPastores.length],
      contatoPastor: `pastor${1 + (indice % 8)}@exemplo.com`,
      liderMinisterio: indice % 3 === 0 ? "Sim" : "Não",
      dons: escolher([
        ["Cantar/Louvar"],
        ["Ensinar"],
        ["Pregar"],
        ["Músico"],
        ["Cantar/Louvar", "Ensinar"],
        ["Pregar", "Ensinar"],
        ["Cantar/Louvar", "Músico"]
      ]),
      tocaInstrumento: indice % 2 === 0 ? "Sim" : "Não",
      motivacao: "Desejo aprender, servir e crescer na missão com a comunidade.",
      alergia: indice % 5 === 0 ? "Sim" : "Não",
      problemasEstomacais: indice % 7 === 0 ? "Sim" : "Não",
      deficiencia: indice % 11 === 0 ? "Sim" : "Não",
      tomaRemedio: indice % 4 === 0 ? "Sim" : "Não",
      restricaoAlimentar: indice % 6 === 0 ? "Sim" : "Não",
      epilepsia: indice % 13 === 0 ? "Sim" : "Não",
      depressao: indice % 9 === 0 ? "Sim" : "Não",
      outroProblemaSaude: indice % 10 === 0 ? "Sim" : "Não",
      declaracaoSaude: true,
      contatoEmergencia: nomesContatosEmergencia[indice % nomesContatosEmergencia.length],
      telefoneEmergencia: `8898${String(indice + 1).padStart(7, "0")}`,
      formaPagamento: indice < 22 ? "Pix" : indice < 32 ? "Espécie" : "Cartão de crédito 3x",
      codigoIndicacao: `DEMO-${numero}`,
      informacoesVerdadeiras: true,
      concordaRegulamento: true,
      autorizacaoResponsavel: "Sim",
      cienciaPagamento: true
    };

    if (registro.liderMinisterio === "Sim") {
      registro.tempoLideranca = `${1 + (indice % 5)} anos`;
    }
    if (registro.tocaInstrumento === "Sim") {
      registro.qualInstrumento = escolher(["Violão", "Teclado", "Percussão"]);
    }
    if (registro.alergia === "Sim") {
      registro.qualAlergia = escolher(["Poeira", "Picada de inseto", "Cenário fictício: nenhuma exposição real"]);
    }
    if (registro.problemasEstomacais === "Sim") {
      registro.qualProblemaEstomacal = "Dado fictício para demonstração";
    }
    if (registro.deficiencia === "Sim") {
      registro.qualDeficiencia = "Dado fictício para demonstração";
    }
    if (registro.tomaRemedio === "Sim") {
      registro.qualRemedio = "Dado fictício para demonstração";
    }
    if (registro.restricaoAlimentar === "Sim") {
      registro.qualRestricaoAlimentar = "Dado fictício para demonstração";
    }
    if (registro.outroProblemaSaude === "Sim") {
      registro.qualOutroProblemaSaude = "Dado fictício para demonstração";
    }

    return registro;
  });
}

function lerInscricoes() {
  if (!fs.existsSync(arquivoInscricoes)) {
    return [];
  }

  let conteudo;
  try {
    conteudo = fs.readFileSync(arquivoInscricoes, "utf8");
  } catch (erro) {
    throw new Error(`Não foi possível ler data/inscricoes.json: ${erro.message}`);
  }

  let registros;
  try {
    registros = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error(`data/inscricoes.json contém JSON inválido: ${erro.message}`);
  }
  if (!Array.isArray(registros)) {
    throw new Error("data/inscricoes.json deve conter uma lista JSON; o arquivo não foi alterado.");
  }
  return registros;
}

function gravarAtomico(registros) {
  fs.mkdirSync(pastaDados, { recursive: true });
  const temporario = path.join(pastaDados, `inscricoes.json.${process.pid}.tmp`);
  let temporarioCriado = false;
  try {
    fs.writeFileSync(temporario, `${JSON.stringify(registros, null, 2)}\n`, {
      encoding: "utf8",
      flag: "wx"
    });
    temporarioCriado = true;
    fs.renameSync(temporario, arquivoInscricoes);
    temporarioCriado = false;
  } finally {
    if (temporarioCriado && fs.existsSync(temporario)) {
      fs.unlinkSync(temporario);
    }
  }
}

function executar() {
  const argumentos = process.argv.slice(2);
  if (argumentos.length > 1 || (argumentos.length === 1 && argumentos[0] !== "--limpar")) {
    throw new Error("Uso: node scripts/popular-demo.js [--limpar]");
  }

  const limpar = argumentos[0] === "--limpar";
  const existentes = lerInscricoes();
  const reais = existentes.filter((registro) =>
    !registro || typeof registro.id !== "string" || !registro.id.startsWith(prefixoDemo));
  const demosRemovidas = existentes.length - reais.length;
  const resultado = limpar ? reais : reais.concat(criarInscricoesDemo());

  gravarAtomico(resultado);
  console.log(`Inscrições adicionadas: ${limpar ? 0 : totalDemo}; inscrições reais mantidas: ${reais.length}.`);
  if (limpar) {
    console.log(`Inscrições de demonstração removidas: ${demosRemovidas}.`);
  }
}

try {
  executar();
} catch (erro) {
  console.error(`Erro: ${erro.message}`);
  process.exitCode = 1;
}
