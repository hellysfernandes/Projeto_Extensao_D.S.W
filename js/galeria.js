const itensGaleria = document.querySelectorAll(".item-galeria");

const visualizador = document.querySelector(".visualizador-galeria");
const imagemAmpliada = visualizador.querySelector("img");
const botaoFechar = document.querySelector(".fechar-galeria");

itensGaleria.forEach(item => {
    item.addEventListener("click", () => {
        const imagem = item.querySelector("img");

        imagemAmpliada.src = imagem.src;
        imagemAmpliada.alt = imagem.alt;

        visualizador.showModal();
    });
});

botaoFechar.addEventListener("click", () => {
    visualizador.close();
});
