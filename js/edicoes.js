const listaEdicoes = document.querySelector("#lista-edicoes");
const filtroAno = document.querySelector("#filtro-ano");
const filtroCidade = document.querySelector("#filtro-cidade");
const mensagemSemResultados = document.querySelector("#mensagem-sem-resultados");

const anos = [... new Set(edicoes.map(edicao => edicao.ano))];

anos.forEach(ano => {
    const opcao = document.createElement("option");

    opcao.value = ano;
    opcao.textContent = ano;

    filtroAno.appendChild(opcao);
});

const cidades = [... new Set(edicoes.map(edicao => edicao.cidade))];

cidades.forEach(cidade => {
    const opcao = document.createElement("option");

    opcao.value = cidade;
    opcao.textContent = cidade;

    filtroCidade.appendChild(opcao);
});

function renderizarEdicoes(lista) {
    listaEdicoes.innerHTML = "";

    lista.forEach(edicao => {
        const card = document.createElement("div");
        card.classList.add("card-edicao");

        const titulo = document.createElement("h3");
        titulo.textContent = `${edicao.numero}ª edição - ${edicao.cidade}`;

        const periodo = document.createElement("p");
        periodo.textContent = `${edicao.mes} de ${edicao.ano}`;

        const resultados = document.createElement("dl");
        resultados.classList.add("dados");

        const dtEvangelizados = document.createElement("dt");
        dtEvangelizados.textContent = "Evangelizados";

        const ddEvangelizados = document.createElement("dd");
        ddEvangelizados.textContent = edicao.resultados.evangelizados.toLocaleString("pt-BR");

        const dtAceitacoes = document.createElement("dt");
        dtAceitacoes.textContent = "Aceitações";

        const ddAceitacoes = document.createElement("dd");
        ddAceitacoes.textContent = edicao.resultados.aceitacoes.toLocaleString("pt-BR");

        const dtReconciliacoes = document.createElement("dt");
        dtReconciliacoes.textContent = "Reconciliações";

        const ddReconciliacoes = document.createElement("dd");
        ddReconciliacoes.textContent = edicao.resultados.reconciliacoes.toLocaleString("pt-BR");

        resultados.append(
            dtEvangelizados,
            ddEvangelizados,
            dtAceitacoes,
            ddAceitacoes,
            dtReconciliacoes,
            ddReconciliacoes
        );

        card.append(titulo, periodo, resultados);

        listaEdicoes.appendChild(card);
    });
}

function filtrarEdicoes() {
    const anoSelecionado = filtroAno.value;
    const cidadeSelecionada = filtroCidade.value;

    const edicoesFiltradas = edicoes.filter(edicao => {
        const correspondeAno = anoSelecionado === "todos" || String(edicao.ano) === anoSelecionado;

        const correspondeCidade = cidadeSelecionada === "todas" || edicao.cidade === cidadeSelecionada;

        return correspondeAno && correspondeCidade;
    });

    mensagemSemResultados.hidden = edicoesFiltradas.length > 0;

    renderizarEdicoes(edicoesFiltradas);
}


filtroAno.addEventListener("change", filtrarEdicoes);
filtroCidade.addEventListener("change", filtrarEdicoes);

renderizarEdicoes(edicoes);
