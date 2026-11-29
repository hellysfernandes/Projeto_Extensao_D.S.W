const dataInicio = document.querySelector("#data-inicio-edicao");
const contador = document.querySelector("#contador");

if (!dataInicio || !contador) {
  throw new Error("Não foi possível encontrar a data de início ou o contador da edição.");
}

const inicio = new Date(`${dataInicio.dateTime}T00:00:00`);

if (Number.isNaN(inicio.getTime())) {
  throw new Error("A data de início da edição é inválida.");
}

const campos = {
  dias: contador.querySelector("#contador-dias"),
  horas: contador.querySelector("#contador-horas"),
  minutos: contador.querySelector("#contador-minutos"),
  segundos: contador.querySelector("#contador-segundos"),
};

function atualizarContador() {
  const segundosRestantes = Math.max(0, Math.floor((inicio.getTime() - Date.now()) / 1000));

  campos.dias.textContent = String(Math.floor(segundosRestantes / 86400)).padStart(2, "0");
  campos.horas.textContent = String(Math.floor((segundosRestantes % 86400) / 3600)).padStart(2, "0");
  campos.minutos.textContent = String(Math.floor((segundosRestantes % 3600) / 60)).padStart(2, "0");
  campos.segundos.textContent = String(segundosRestantes % 60).padStart(2, "0");
}

atualizarContador();
window.setInterval(atualizarContador, 1000);
