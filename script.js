class GameController {
  constructor() {
    this.winBtn = document.getElementById("btn-win");
    this.escapeBtn = document.getElementById("btn-escape");
    this.message = document.getElementById("message");
    this.resetBtn = document.getElementById("reset-btn");
    this.gameArea = document.querySelector(".game-area");
    this.confettiCanvas = document.getElementById("confetti");
    this.confettiCtx = this.confettiCanvas.getContext("2d");

    this.gameWon = false;
    this.escapeAttempts = 0;

    this.init();
  }

  init() {
    this.setupCanvas();
    this.bindEvents();
    this.startEscapeBehavior();
  }

  setupCanvas() {
    this.confettiCanvas.width = window.innerWidth;
    this.confettiCanvas.height = window.innerHeight;

    window.addEventListener("resize", () => {
      this.confettiCanvas.width = window.innerWidth;
      this.confettiCanvas.height = window.innerHeight;
    });
  }

  bindEvents() {
    // Botão de vitória
    this.winBtn.addEventListener("click", () => this.handleWin());
    this.winBtn.addEventListener("touchstart", () => this.handleWin());

    // Botão de reset
    this.resetBtn.addEventListener("click", () => this.resetGame());
    this.resetBtn.addEventListener("touchstart", () => this.resetGame());

    // Previne o comportamento padrão de zoom duplo no mobile
    this.winBtn.addEventListener("touchend", (e) => e.preventDefault());
    this.resetBtn.addEventListener("touchend", (e) => e.preventDefault());
  }

  startEscapeBehavior() {
    // Detecta quando o mouse/touch se aproxima do botão vermelho
    this.escapeBtn.addEventListener("mouseenter", () =>
      this.moveEscapeButton()
    );
    this.escapeBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      this.moveEscapeButton();
    });

    // Adiciona detecção de proximidade para touch
    this.gameArea.addEventListener("touchmove", (e) => {
      if (this.gameWon) return;

      const touch = e.touches[0];
      const btnRect = this.escapeBtn.getBoundingClientRect();
      const distance = this.calculateDistance(
        touch.clientX,
        touch.clientY,
        btnRect.left + btnRect.width / 2,
        btnRect.top + btnRect.height / 2
      );

      // Se estiver muito próximo (menos de 80px), move o botão
      if (distance < 80) {
        this.moveEscapeButton();
      }
    });

    // Para mouse também
    this.gameArea.addEventListener("mousemove", (e) => {
      if (this.gameWon) return;

      const btnRect = this.escapeBtn.getBoundingClientRect();
      const distance = this.calculateDistance(
        e.clientX,
        e.clientY,
        btnRect.left + btnRect.width / 2,
        btnRect.top + btnRect.height / 2
      );

      if (distance < 60) {
        this.moveEscapeButton();
      }
    });
  }

  calculateDistance(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  }

  moveEscapeButton() {
    if (this.gameWon) return;

    this.escapeAttempts++;

    const gameAreaRect = this.gameArea.getBoundingClientRect();
    const btnRect = this.escapeBtn.getBoundingClientRect();

    // Calcula nova posição aleatória dentro da área do jogo
    const maxX = this.gameArea.clientWidth - this.escapeBtn.offsetWidth;
    const maxY = this.gameArea.clientHeight - this.escapeBtn.offsetHeight;

    let newX, newY;

    // Garante que o botão não fique muito próximo do botão de vitória
    do {
      newX = Math.random() * maxX;
      newY = Math.random() * maxY;
    } while (newX < 200); // Mantém distância do botão verde

    // Animação de movimento suave
    this.escapeBtn.style.transition = "all 0.3s ease";
    this.escapeBtn.style.right = ""; // Remove a propriedade right
    this.escapeBtn.style.left = newX + "px";
    this.escapeBtn.style.top = newY + "px";

    // Adiciona efeito de "salto"
    this.escapeBtn.style.transform = "scale(0.9)";
    setTimeout(() => {
      this.escapeBtn.style.transform = "scale(1)";
    }, 150);

    // Mensagens engraçadas conforme as tentativas
    this.showEscapeMessage();
  }

  showEscapeMessage() {
    const messages = [
      "🏃‍♂️ Quase pegou!",
      "😄 Sou muito rápido!",
      "🎯 Tente de novo!",
      "🚀 Não consegue me pegar!",
      "😜 Muito devagar!",
      "⚡ Velocidade da luz!",
    ];

    if (this.escapeAttempts <= messages.length) {
      this.showMessage(messages[this.escapeAttempts - 1], "info", 1500);
    }
  }

  handleWin() {
    if (this.gameWon) return;

    this.gameWon = true;
    this.showMessage(
      "🎉 Parabéns! Acertou na mosca! 🎉 Eu te amo muito S2",
      "success"
    );
    this.resetBtn.classList.remove("hidden");

    // Esconde o botão vermelho
    this.escapeBtn.style.display = "none";

    // Inicia animação de confetti
    this.startConfetti();

    // Adiciona efeito ao botão de vitória
    this.winBtn.classList.add("bounce");
  }

  resetGame() {
    this.gameWon = false;
    this.escapeAttempts = 0;

    // Reseta mensagem
    this.message.classList.add("hidden");
    this.resetBtn.classList.add("hidden");

    // Reseta botões - limpa todos os estilos inline
    this.escapeBtn.style.display = "block";
    this.escapeBtn.style.left = "";
    this.escapeBtn.style.top = "";
    this.escapeBtn.style.right = "";
    this.escapeBtn.style.transform = "";
    this.escapeBtn.style.transition = "";
    this.escapeBtn.style.position = "";

    this.winBtn.classList.remove("bounce");

    // Para confetti
    this.stopConfetti();

    // Força reposicionamento usando as classes CSS originais
    this.escapeBtn.offsetHeight; // força reflow
  }

  showMessage(text, type, duration = 0) {
    this.message.textContent = text;
    this.message.className = `message ${type}`;
    this.message.classList.remove("hidden");

    if (duration > 0) {
      setTimeout(() => {
        this.message.classList.add("hidden");
      }, duration);
    }
  }

  startConfetti() {
    this.confettiParticles = [];

    // Cria partículas de confetti
    for (let i = 0; i < 100; i++) {
      this.confettiParticles.push({
        x: Math.random() * this.confettiCanvas.width,
        y: -10,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 1,
        color: this.getRandomColor(),
        size: Math.random() * 6 + 2,
      });
    }

    this.confettiAnimation = requestAnimationFrame(() => this.updateConfetti());
  }

  updateConfetti() {
    this.confettiCtx.clearRect(
      0,
      0,
      this.confettiCanvas.width,
      this.confettiCanvas.height
    );

    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const particle = this.confettiParticles[i];

      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.1; // gravity

      this.confettiCtx.fillStyle = particle.color;
      this.confettiCtx.fillRect(
        particle.x,
        particle.y,
        particle.size,
        particle.size
      );

      // Remove partículas que saíram da tela
      if (particle.y > this.confettiCanvas.height) {
        this.confettiParticles.splice(i, 1);
      }
    }

    // Continua a animação se ainda houver partículas
    if (this.confettiParticles.length > 0) {
      this.confettiAnimation = requestAnimationFrame(() =>
        this.updateConfetti()
      );
    }
  }

  stopConfetti() {
    if (this.confettiAnimation) {
      cancelAnimationFrame(this.confettiAnimation);
    }
    this.confettiCtx.clearRect(
      0,
      0,
      this.confettiCanvas.width,
      this.confettiCanvas.height
    );
    this.confettiParticles = [];
  }

  getRandomColor() {
    const colors = [
      "#ff6b6b",
      "#4ecdc4",
      "#45b7d1",
      "#f9ca24",
      "#f0932b",
      "#eb4d4b",
      "#6c5ce7",
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}

// Inicia o jogo quando a página carrega
document.addEventListener("DOMContentLoaded", () => {
  new GameController();
});

// Previne zoom duplo no iOS
document.addEventListener(
  "touchend",
  function (e) {
    const now = new Date().getTime();
    if (now - lastTouchEnd <= 300) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  },
  false
);

let lastTouchEnd = 0;
