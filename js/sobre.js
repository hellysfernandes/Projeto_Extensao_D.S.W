const totais = edicoes.reduce((acumulador, edicao) => {
    acumulador.evangelizados += edicao.resultados.evangelizados;
    acumulador.aceitacoes += edicao.resultados.aceitacoes;
    acumulador.reconciliacoes += edicao.resultados.reconciliacoes;

    return acumulador;

}, {
    evangelizados: 0,
    aceitacoes: 0,
    reconciliacoes: 0
});

const resumo = document.querySelector("#resumo-edicoes");

const indicadores = [
    {
        titulo: "Evangelizados",
        valor: totais.evangelizados
    },
    {
        titulo: "Aceitações",
        valor: totais.aceitacoes
    },
    {
        titulo: "Reconciliações",
        valor: totais.reconciliacoes
    }
];

indicadores.forEach(indicador => {
    const card = document.createElement("div");
    const titulo = document.createElement("h4");
    const valor = document.createElement("p");

    card.classList.add("card-indicador");

    titulo.textContent = indicador.titulo;
    valor.textContent = indicador.valor.toLocaleString("pt-BR");

    card.append(titulo, valor);
    resumo.appendChild(card);
});

const grafico = document.querySelector("#grafico-edicoes");

const maiorTotal = Math.max(
    totais.evangelizados,
    totais.aceitacoes,
    totais.reconciliacoes
);

indicadores.forEach(indicador => {
    const linha = document.createElement("div");
    const titulo = document.createElement("h4");
    const valor = document.createElement("span");
    const barraFundo = document.createElement("div");
    const barra = document.createElement("div");

    linha.classList.add("linha-grafico");
    barraFundo.classList.add("barra-fundo");
    barra.classList.add("barra");

    titulo.textContent = indicador.titulo;
    valor.textContent = indicador.valor.toLocaleString("pt-BR");

    barra.style.width = `${(indicador.valor / maiorTotal) * 100}%`;

    barraFundo.appendChild(barra);
    linha.append(titulo, valor, barraFundo);
    grafico.appendChild(linha);
});

console.log(totais);