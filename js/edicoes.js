const listaEdicoes = document.querySelector("#lista-edicoes");

edicoes.forEach(edicao => {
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
