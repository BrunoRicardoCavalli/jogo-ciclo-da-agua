let dadosJogo = null;
let score = 0;

// Sons
const clickSound = new Audio("sounds/click.mp3");
const correctSound = new Audio("sounds/win.mp3");
const wrongSound = new Audio("sounds/fail.mp3");

// Carregar dados JSON
async function carregarDados() {
  try {
    const res = await fetch("jogo.json");
    if (!res.ok) throw new Error("Erro ao carregar o JSON");
    dadosJogo = await res.json();
    console.log("Dados do jogo carregados:", dadosJogo);
  } catch (error) {
    console.error("Erro ao carregar jogo.json", error);
    alert("Não foi possível carregar os dados do jogo.");
  }
}

// Inicia o jogo
async function iniciarJogo() {
  if (!dadosJogo) await carregarDados();

  score = 0;
  document.getElementById("score").textContent = score;
  document.getElementById("message").textContent = "";

  montarAlvos();
  montarDraggables();
}

// Monta os alvos
function montarAlvos() {
  const container = document.getElementById("targets-container");
  container.innerHTML = "";

  dadosJogo.etapas.forEach(etapa => {
    const target = document.createElement("div");
    target.className = "target";
    target.textContent = etapa.nome;
    target.dataset.nome = etapa.nome;

    target.addEventListener("dragover", e => e.preventDefault());
    target.addEventListener("drop", e => {
      e.preventDefault();
      clickSound.play(); // som ao soltar
      const draggableId = e.dataTransfer.getData("text");
      const draggable = document.getElementById(draggableId);
      verificarAcerto(draggable, target);
    });

    container.appendChild(target);
  });
}

// Monta os blocos arrastáveis
function montarDraggables() {
  const container = document.getElementById("draggables-container");
  container.innerHTML = "";

  const etapas = [...dadosJogo.etapas].sort(() => Math.random() - 0.5);

  etapas.forEach((etapa, index) => {
    const draggable = document.createElement("div");
    draggable.className = "draggable";
    draggable.id = `draggable-${index}`;
    draggable.textContent = etapa.descricao;
    draggable.draggable = true;
    draggable.dataset.nome = etapa.nome;

    draggable.addEventListener("dragstart", e => {
      clickSound.play(); // som ao começar a arrastar
      e.dataTransfer.setData("text", draggable.id);
    });

    container.appendChild(draggable);
  });
}

// Verifica acerto
function verificarAcerto(draggable, target) {
  if (draggable.dataset.nome === target.dataset.nome) {
    draggable.classList.add("correct");
    target.classList.add("correct");
    draggable.draggable = false;
    target.appendChild(draggable);
    score++;
    document.getElementById("score").textContent = score;
    correctSound.play(); // som de acerto
    verificarFimJogo();
  } else {
    draggable.classList.add("incorrect");
    wrongSound.play(); // som de erro
    setTimeout(() => draggable.classList.remove("incorrect"), 800);
  }
}

// Fim de jogo
function verificarFimJogo() {
  const draggables = document.querySelectorAll(".draggable");
  const finalizado = Array.from(draggables).every(d => !d.draggable);

  if (finalizado) {
    document.getElementById("message").textContent = `🎉 Parabéns! Pontuação total: ${score}`;
  }
}

// Botões
document.getElementById("start-btn").addEventListener("click", async () => {
  clickSound.play();
  document.getElementById("start-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");

  await iniciarJogo();
});

document.getElementById("restart-btn").addEventListener("click", () => {
  clickSound.play();
  iniciarJogo();
});

document.getElementById("new-round-btn").addEventListener("click", () => {
  clickSound.play();
  iniciarJogo();
});

// Carrega dados ao abrir a página
carregarDados();
