const bola = document.getElementById("bola");
const status = document.getElementById("status");
const resultado = document.getElementById("resultado");
const melhorEl = document.getElementById("melhor");
const historicoEl = document.getElementById("historico");
const startBtn = document.getElementById("startBtn");
const temposEl = document.getElementById("tempos");

const ctx = document.getElementById("grafico").getContext("2d");

let startTime = 0;
let timeout = null;
let rodada = 0;
let tempos = [];
let podeClicar = false;
let grafico = null;

/* ===============================
   LOCAL STORAGE
================================ */

function getHistorico() {
  return JSON.parse(localStorage.getItem("historicoReflexo")) || [];
}

function salvarResultado(media) {
  const historico = getHistorico();

  historico.push({
    data: new Date().toLocaleString(),
    media
  });

  localStorage.setItem("historicoReflexo", JSON.stringify(historico));

  const melhor = Math.min(...historico.map(h => h.media));
  localStorage.setItem("melhorTempo", melhor);

  mostrarHistorico();
  mostrarMelhor();
  atualizarGrafico();
}

/* ===============================
   UI
================================ */

function mostrarHistorico() {
  const historico = getHistorico();

  // Ordena por melhor média (menor valor)
  const top3 = [...historico]
    .sort((a, b) => a.media - b.media)
    .slice(0, 3);

  historicoEl.innerHTML = "";

  top3.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerText = `#${index + 1} - ${item.media} ms (${item.data})`;
    historicoEl.appendChild(li);
  });
}

function mostrarMelhor() {
  const melhor = localStorage.getItem("melhorTempo");
  if (melhor) {
    melhorEl.innerText = `🏆 Melhor média geral: ${melhor} ms`;
  }
}

/* ===============================
   GRÁFICO
================================ */

function atualizarGrafico() {
  const historico = getHistorico();
  const labels = historico.map((_, i) => `Teste ${i + 1}`);
  const dados = historico.map(h => h.media);

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Média (ms)",
        data: dados,
        borderColor: "blue",
        backgroundColor: "rgba(0,0,255,0.1)",
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: false }
      }
    }
  });
}

/* ===============================
   JOGO
================================ */

function iniciarRodada() {
  bola.style.background = "red";
  podeClicar = false;
  status.innerText = `Rodada ${rodada + 1} de 5 - Aguarde...`;

  const tempoAleatorio = Math.random() * 3000 + 2000;

  timeout = setTimeout(() => {
    bola.style.background = "green";
    startTime = Date.now();
    podeClicar = true;
    status.innerText = "CLIQUE!";
  }, tempoAleatorio);
}

bola.addEventListener("click", () => {
  if (!podeClicar) return;

  const tempoReacao = Date.now() - startTime;
  tempos.push(tempoReacao);
  rodada++;

  podeClicar = false;
  clearTimeout(timeout);

  if (rodada < 5) {
    iniciarRodada();
  } else {
    const melhorRodada = Math.min(...tempos);

    temposEl.innerHTML = tempos
      .map(t =>
        t === melhorRodada
          ? `<span class="melhor-rodada">${t} ms</span>`
          : `${t} ms`
      )
      .join(" | ");

    const media = Math.round(
      tempos.reduce((a, b) => a + b, 0) / tempos.length
    );

    resultado.innerText = `Valor médio: ${media} ms`;
    status.innerText = "Teste finalizado";
    startBtn.disabled = false;

    salvarResultado(media);
  }
});

startBtn.addEventListener("click", () => {
  rodada = 0;
  tempos = [];
  temposEl.innerHTML = "";
  resultado.innerText = "";
  status.innerText = "Prepare-se...";
  startBtn.disabled = true;
  iniciarRodada();
});

/* ===============================
   INIT
================================ */

mostrarHistorico();
mostrarMelhor();
atualizarGrafico();
