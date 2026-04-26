const PisaProgress = (() => {
  const STORAGE_KEY = "pisaMathProgress";
  const RESOURCE_ART = {
    cafeteria: { icon: "☕", stickers: ["🥪", "🥤", "📉"] },
    torneo: { icon: "⚽", stickers: ["🏟️", "📊", "📐"] },
    habitacion: { icon: "🛋️", stickers: ["📚", "🪴", "🎨"] },
    alhambra: { icon: "🏰", stickers: ["🚌", "📍", "📏"] },
    redes: { icon: "💛", stickers: ["📱", "🐾", "💶"] },
    deporte: { icon: "🏀", stickers: ["🏊", "🛼", "🎯"] },
    huerto: { icon: "🌱", stickers: ["🍅", "🥒", "🌧️"] },
    ruedas: { icon: "🚲", stickers: ["🛴", "🏍️", "🚗"] },
    mercadillo: { icon: "🧺", stickers: ["🫒", "🧄", "🥜"] }
  };

  function normalize(values) {
    return [...values].sort().join("|");
  }

  function readProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function writeProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  function getResourceId() {
    const fileName = window.location.pathname.split("/").pop() || "index.html";
    return fileName.replace(".html", "");
  }

  function saveResourceProgress(resourceId, payload) {
    const progress = readProgress();
    progress[resourceId] = {
      ...payload,
      updatedAt: new Date().toISOString()
    };
    writeProgress(progress);
  }

  function getResourceArt(resourceId) {
    return RESOURCE_ART[resourceId] || { icon: "✨", stickers: ["📘", "➗", "🧠"] };
  }

  function decorateIndexCards() {
    document.querySelectorAll(".resource-card.active").forEach((card) => {
      const link = card.querySelector(".resource-link[href]");
      const title = card.querySelector("h2");

      if (!link || !title || card.querySelector(".resource-illustration")) {
        return;
      }

      const resourceId = link.getAttribute("href").split("/").pop().replace(".html", "");
      const art = getResourceArt(resourceId);
      const badge = document.createElement("div");
      badge.className = "resource-illustration";
      badge.innerHTML = `
        <span class="resource-illustration-main">${art.icon}</span>
        <span class="resource-illustration-mini">${art.stickers[0]}</span>
        <span class="resource-illustration-mini">${art.stickers[1]}</span>
      `;

      title.insertAdjacentElement("beforebegin", badge);
    });
  }

  function decorateActivityHeader() {
    const header = document.querySelector(".activity-header");
    const title = header?.querySelector("h1");
    const subtitle = header?.querySelector(".subtitle");
    const resourceId = getResourceId();

    if (!header || !title || !subtitle || header.querySelector(".activity-stickers")) {
      return;
    }

    const art = getResourceArt(resourceId);
    const icon = document.createElement("span");
    icon.className = "activity-title-icon";
    icon.textContent = art.icon;
    title.prepend(icon);

    const stickers = document.createElement("div");
    stickers.className = "activity-stickers";
    stickers.innerHTML = art.stickers
      .map((sticker) => `<span class="activity-sticker">${sticker}</span>`)
      .join("");

    subtitle.insertAdjacentElement("afterend", stickers);
  }

  function buildCardStatus(progressItem) {
    if (!progressItem) {
      return "Sin intentar todavía";
    }

    const percentage = Math.round((progressItem.score / progressItem.total) * 100);
    const date = new Date(progressItem.updatedAt).toLocaleDateString("es-ES");
    return `Último resultado: ${progressItem.score}/${progressItem.total} (${percentage}%) · ${date}`;
  }

  function getSelections(question, index) {
    const qName = `q${index + 1}`;
    const type = question.dataset.type;
    const nodes = question.querySelectorAll(`[name="${qName}"]`);

    if (type === "single") {
      const checked = [...nodes].find((node) => node.checked);
      return checked ? [checked.value] : [];
    }

    return [...nodes].filter((node) => node.checked).map((node) => node.value);
  }

  function buildLiveMessage(score, answered, total) {
    if (answered === 0) {
      return "Empieza a responder para ver tu progreso provisional.";
    }

    if (score === total) {
      return "Vas perfecto por ahora. Mantén ese nivel.";
    }

    if (score >= Math.ceil(total * 0.7)) {
      return "Muy buen ritmo. Estás cerca de una nota alta.";
    }

    if (score >= Math.ceil(total * 0.4)) {
      return "Buen avance. Revisa con calma las preguntas que te generan dudas.";
    }

    return "Sigue intentándolo. Leer bien cada dato suele marcar la diferencia.";
  }

  function renderLiveScore(questions) {
    const quizCard = document.querySelector(".quiz");
    if (!quizCard || questions.length === 0) {
      return null;
    }

    const panel = document.createElement("section");
    panel.className = "live-score";
    panel.innerHTML = `
      <p class="live-score-label">Calificación en tiempo real</p>
      <p class="live-score-value" id="liveScoreValue">0 / ${questions.length}</p>
      <p class="live-score-meta" id="liveScoreMeta">0% · 0 de ${questions.length} preguntas respondidas</p>
      <p class="live-score-message" id="liveScoreMessage">Empieza a responder para ver tu progreso provisional.</p>
    `;

    quizCard.insertBefore(panel, quizCard.firstElementChild?.nextElementSibling || quizCard.firstChild);
    return panel;
  }

  function updateLiveScore(questions) {
    const valueNode = document.getElementById("liveScoreValue");
    const metaNode = document.getElementById("liveScoreMeta");
    const messageNode = document.getElementById("liveScoreMessage");

    if (!valueNode || !metaNode || !messageNode) {
      return;
    }

    let score = 0;
    let answered = 0;

    questions.forEach((question, index) => {
      const answer = JSON.parse(question.dataset.answer);
      const selected = getSelections(question, index);

      if (selected.length > 0) {
        answered += 1;
      }

      if (normalize(answer) === normalize(selected)) {
        score += 1;
      }
    });

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);
    valueNode.textContent = `${score} / ${total}`;
    metaNode.textContent = `${percentage}% · ${answered} de ${total} preguntas respondidas`;
    messageNode.textContent = buildLiveMessage(score, answered, total);
  }

  function renderIndexProgress() {
    const progress = readProgress();
    const cards = document.querySelectorAll(".resource-card.active");
    decorateIndexCards();
    const attempted = Object.values(progress).filter((item) => item && item.total).length;
    const bestScore = Object.values(progress).reduce((best, item) => {
      if (!item || !item.total) {
        return best;
      }

      const candidate = Math.round((item.score / item.total) * 100);
      return Math.max(best, candidate);
    }, 0);

    const latest = Object.entries(progress)
      .filter(([, item]) => item && item.updatedAt)
      .sort((left, right) => new Date(right[1].updatedAt) - new Date(left[1].updatedAt))[0];

    const header = document.querySelector(".site-header");
    if (header) {
      const existing = document.getElementById("progressOverview");
      if (existing) {
        existing.remove();
      }

      const overview = document.createElement("section");
      overview.id = "progressOverview";
      overview.className = "progress-overview";
      overview.innerHTML = `
        <p class="progress-overview-title">Seguimiento del alumno</p>
        <p class="progress-overview-text">Recursos intentados: ${attempted}. Mejor puntuación: ${bestScore}%. ${latest ? `Última actividad: ${latest[0]}.` : "Todavía no hay intentos guardados."}</p>
      `;
      header.appendChild(overview);
    }

    cards.forEach((card) => {
      const link = card.querySelector(".resource-link[href]");
      if (!link) {
        return;
      }

      const resourceId = link.getAttribute("href").split("/").pop().replace(".html", "");
      let status = card.querySelector(".resource-status");
      if (!status) {
        status = document.createElement("p");
        status.className = "resource-status";
        link.insertAdjacentElement("beforebegin", status);
      }

      status.textContent = buildCardStatus(progress[resourceId]);
    });
  }

  function bindActivityProgress() {
    const checkButton = document.getElementById("checkBtn");
    const resetButton = document.getElementById("resetBtn");
    const scoreText = document.getElementById("scoreText");
    const questions = [...document.querySelectorAll(".question")];
    const resourceId = getResourceId();

    if (!checkButton || !scoreText || questions.length === 0) {
      return;
    }

    decorateActivityHeader();
    renderLiveScore(questions);
    updateLiveScore(questions);

    questions.forEach((question) => {
      question.querySelectorAll("input").forEach((input) => {
        input.addEventListener("change", () => {
          updateLiveScore(questions);
        });
      });
    });

    checkButton.addEventListener("click", () => {
      const scoreMatch = scoreText.textContent.match(/(\d+)\s*\/\s*(\d+)/);
      if (!scoreMatch) {
        return;
      }

      saveResourceProgress(resourceId, {
        score: Number(scoreMatch[1]),
        total: Number(scoreMatch[2]),
        title: document.title
      });
    });

    if (resetButton) {
      resetButton.addEventListener("click", () => {
        const progress = readProgress();
        if (progress[resourceId]) {
          progress[resourceId].lastResetAt = new Date().toISOString();
          writeProgress(progress);
        }

        updateLiveScore(questions);
      });
    }
  }

  function init() {
    if (document.querySelector(".resource-panel")) {
      renderIndexProgress();
      return;
    }

    bindActivityProgress();
  }

  return {
    init,
    readProgress,
    saveResourceProgress
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  PisaProgress.init();
});
