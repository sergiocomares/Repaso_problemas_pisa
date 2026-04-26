const explanations = {
  q1: {
    ok: "Correcto. En un grupo de 3 equipos se juegan 3 enfrentamientos: A-B, A-C y B-C.",
    bad: "En cada grupo hay 3 equipos y cada uno juega contra los otros dos. Eso produce 3 partidos en total."
  },
  q2: {
    ok: "Correcto. En el campo se observan rectángulos (zonas y área total) y la circunferencia central.",
    bad: "Revisa las líneas del campo: aparecen rectángulos y una circunferencia central."
  },
  q3: {
    ok: "Correcto. El coste total puede expresarse sumando por partes o agrupando el coste por equipo y multiplicando por 6.",
    bad: "Cada equipo paga 50 + 10 x 11 = 160 euros. Luego se multiplica por 6 equipos para obtener 960 euros."
  },
  q4: {
    ok: "Correcto. Un equipo tiene 11 jugadores y cada uno consume 1,5 litros por partido: y = 1,5 x 11 x.",
    bad: "Debes multiplicar consumo por jugador, numero de jugadores y numero de partidos: y = 1,5 x 11 x."
  },
  q5: {
    ok: "Correcto. Con P = 3g + 1e + 0p, dos victorias y una derrota dan 3 + 3 + 0 = 6 puntos, que coincide con la puntuación del equipo A.",
    bad: "Aplica la fórmula: P = 3g + 1e + 0p. El equipo A tiene 6 puntos. Comprueba qué combinación de g, e y p da exactamente 6."
  },
  q6: {
    ok: "Correcto. Si area = largo x ancho, entonces ancho = 660 / 40 = 16,5 metros.",
    bad: "Despeja el ancho: 660 dividido entre 40 da 16,5 metros."
  },
  q7: {
    ok: "Correcto. D parte con 4 puntos y A con 6. Para superarlo, D necesita ganar los dos partidos o ganar uno y empatar otro.",
    bad: "Compara los puntos iniciales: A tiene 6 y D tiene 4. D debe sumar mas puntos que A en la 2. fase para quedar por delante."
  },
  q8: {
    ok: "Correcto. Si hay 8 partidos y se juega cada 3 dias, la fecha final es 1 + 3 x (8 - 1) = 22 de diciembre.",
    bad: "Cuenta los saltos de 3 dias entre 8 partidos: hay 7 saltos. 1 + 21 = 22 de diciembre."
  }
};

function normalize(values) {
  return [...values].sort().join("|");
}

function getSelections(name, type) {
  const nodes = document.querySelectorAll(`[name="${name}"]`);

  if (type === "single") {
    const checked = [...nodes].find((node) => node.checked);
    return checked ? [checked.value] : [];
  }

  return [...nodes].filter((node) => node.checked).map((node) => node.value);
}

function setFeedback(box, isCorrect, text) {
  box.className = `feedback ${isCorrect ? "ok" : "bad"}`;
  box.textContent = text;
}

function clearFeedback() {
  document.querySelectorAll(".feedback").forEach((box) => {
    box.className = "feedback";
    box.textContent = "";
  });
}

function buildSummary(score) {
  if (score === 8) {
    return "Excelente. Has resuelto todas las cuestiones del torneo con razonamiento matematico completo.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas gran parte del analisis de datos y solo faltan pequenos ajustes.";
  }

  if (score >= 4) {
    return "Buen avance. Conviene repasar lectura de datos y planteamiento de expresiones algebraicas.";
  }

  return "Sigue practicando. Lee con calma cada dato del escenario y relaciona cada pregunta con la informacion clave.";
}

function initCalculator() {
  const display = document.getElementById("calcDisplay");
  const keys = document.querySelectorAll(".calc-key");
  const toggleButton = document.getElementById("calcToggle");
  const body = document.getElementById("calcBody");

  if (!display || !keys.length || !toggleButton || !body) {
    return;
  }

  let expression = "0";
  let justEvaluated = false;

  const operatorPattern = /[+\-*/^]$/;

  function formatForDisplay(value) {
    return value.replace(/\./g, ",").replace(/\*/g, "×");
  }

  function updateDisplay(value = expression) {
    display.textContent = formatForDisplay(value || "0");
  }

  function sanitizeExpression(raw) {
    let safe = raw.replace(/,/g, ".");
    safe = safe.replace(/pi/g, "Math.PI");
    safe = safe.replace(/sqrt\(/g, "Math.sqrt(");
    safe = safe.replace(/\^/g, "**");

    if (/[^0-9+\-*/().*A-Za-z]/.test(safe)) {
      throw new Error("Formato no permitido");
    }

    return safe;
  }

  function evaluateExpression() {
    try {
      const safe = sanitizeExpression(expression);
      const result = Function(`"use strict"; return (${safe});`)();

      if (!Number.isFinite(result)) {
        throw new Error("Resultado invalido");
      }

      const rounded = Number.parseFloat(result.toFixed(12)).toString();
      expression = rounded;
      justEvaluated = true;
      updateDisplay();
    } catch {
      expression = "0";
      justEvaluated = false;
      display.textContent = "Error";
    }
  }

  function appendValue(value) {
    const isDigit = /\d/.test(value);

    if (justEvaluated && (isDigit || value === "pi" || value === "(" || value === "sqrt(")) {
      expression = "0";
      justEvaluated = false;
    }

    if (value === "pi") {
      if (expression === "0") {
        expression = "pi";
      } else {
        expression += "pi";
      }
      updateDisplay();
      return;
    }

    if (value === "sqrt(") {
      if (expression === "0" || justEvaluated) {
        expression = "sqrt(";
      } else {
        expression += "sqrt(";
      }
      justEvaluated = false;
      updateDisplay();
      return;
    }

    if (operatorPattern.test(value)) {
      if (operatorPattern.test(expression)) {
        expression = expression.slice(0, -1) + value;
      } else {
        expression += value;
      }
      justEvaluated = false;
      updateDisplay();
      return;
    }

    if (expression === "0" && isDigit) {
      expression = value;
    } else {
      expression += value;
    }

    justEvaluated = false;
    updateDisplay();
  }

  function appendDecimal() {
    const match = expression.match(/([\d.]+)$/);
    if (match && match[0].includes(".")) {
      return;
    }

    if (justEvaluated) {
      expression = "0.";
      justEvaluated = false;
      updateDisplay();
      return;
    }

    if (expression === "0" || operatorPattern.test(expression) || expression.endsWith("(")) {
      expression += "0.";
    } else {
      expression += ".";
    }

    updateDisplay();
  }

  function toggleSign() {
    const match = expression.match(/(-?[\d.]+)$/);

    if (!match) {
      return;
    }

    const current = match[0];
    const toggled = current.startsWith("-") ? current.slice(1) : `-${current}`;
    expression = `${expression.slice(0, -current.length)}${toggled}`;
    justEvaluated = false;
    updateDisplay();
  }

  function clearAll() {
    expression = "0";
    justEvaluated = false;
    updateDisplay();
  }

  keys.forEach((key) => {
    if (key.classList.contains("calc-key-empty")) {
      return;
    }

    key.addEventListener("click", () => {
      const { action, value } = key.dataset;

      if (action === "clear") {
        clearAll();
        return;
      }

      if (action === "equals") {
        evaluateExpression();
        return;
      }

      if (action === "decimal") {
        appendDecimal();
        return;
      }

      if (action === "toggleSign") {
        toggleSign();
        return;
      }

      if (action === "sqrt") {
        appendValue("sqrt(");
        return;
      }

      if (action === "square") {
        appendValue("^2");
        return;
      }

      if (action === "inverse") {
        expression = `(1/(${expression}))`;
        evaluateExpression();
        return;
      }

      if (typeof value === "string") {
        appendValue(value);
      }
    });
  });

  toggleButton.addEventListener("click", () => {
    const isHidden = body.classList.toggle("hidden");
    toggleButton.textContent = isHidden ? "+" : "×";
    toggleButton.setAttribute("aria-expanded", (!isHidden).toString());
  });

  // Arrastrable
  const widget = toggleButton.closest(".calc-widget");
  let dragging = false;
  let ox = 0;
  let oy = 0;

  function startDrag(clientX, clientY) {
    const rect = widget.getBoundingClientRect();
    widget.style.right = "";
    widget.style.left = rect.left + "px";
    widget.style.top = rect.top + "px";
    ox = clientX - rect.left;
    oy = clientY - rect.top;
    dragging = true;
    widget.style.cursor = "grabbing";
  }

  function moveDrag(clientX, clientY) {
    if (!dragging) { return; }
    const maxLeft = window.innerWidth - widget.offsetWidth;
    const maxTop = window.innerHeight - widget.offsetHeight;
    widget.style.left = Math.max(0, Math.min(clientX - ox, maxLeft)) + "px";
    widget.style.top = Math.max(0, Math.min(clientY - oy, maxTop)) + "px";
  }

  function stopDrag() {
    dragging = false;
    widget.style.cursor = "";
  }

  const dragHandle = widget.querySelector(".calc-header");

  dragHandle.addEventListener("mousedown", (e) => {
    if (e.target === toggleButton) { return; }
    startDrag(e.clientX, e.clientY);
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => { moveDrag(e.clientX, e.clientY); });
  document.addEventListener("mouseup", stopDrag);

  dragHandle.addEventListener("touchstart", (e) => {
    if (e.target === toggleButton) { return; }
    const t = e.touches[0];
    startDrag(t.clientX, t.clientY);
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (!dragging) { return; }
    const t = e.touches[0];
    moveDrag(t.clientX, t.clientY);
    e.preventDefault();
  }, { passive: false });

  document.addEventListener("touchend", stopDrag);

  updateDisplay();
}

document.addEventListener("DOMContentLoaded", () => {
  initCalculator();

  const checkButton = document.getElementById("checkBtn");
  const resetButton = document.getElementById("resetBtn");

  if (!checkButton || !resetButton) {
    return;
  }

  checkButton.addEventListener("click", () => {
    const questions = document.querySelectorAll(".question");
    let score = 0;

    questions.forEach((question, index) => {
      const qName = `q${index + 1}`;
      const answer = JSON.parse(question.dataset.answer);
      const type = question.dataset.type;
      const selected = getSelections(qName, type);
      const feedbackBox = question.querySelector(".feedback");
      const isCorrect = normalize(answer) === normalize(selected);

      if (isCorrect) {
        score += 1;
      }

      if (feedbackBox) {
        setFeedback(feedbackBox, isCorrect, explanations[qName][isCorrect ? "ok" : "bad"]);
      }
    });

    const resultsBox = document.getElementById("resultsBox");
    const scoreText = document.getElementById("scoreText");
    const summaryText = document.getElementById("summaryText");

    if (resultsBox && scoreText && summaryText) {
      resultsBox.classList.add("show");
      scoreText.textContent = `${score} / 8`;
      summaryText.textContent = buildSummary(score);
      resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  resetButton.addEventListener("click", () => {
    const quiz = document.getElementById("quizForm");
    const resultsBox = document.getElementById("resultsBox");

    if (quiz) {
      quiz.reset();
    }

    clearFeedback();

    if (resultsBox) {
      resultsBox.classList.remove("show");
    }
  });
});
