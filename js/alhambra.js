const explanations = {
  q1: {
    ok: "Correcto. La tabla A muestra proporciones correctas: si hay 30 estudiantes puedes hacer 2 grupos de 15, 3 de 10, 6 de 5, etc.",
    bad: "Busca proporciones validas de 30. Si divides 30 entre diferentes numeros obtienes agrupaciones exactas."
  },
  q2: {
    ok: "Correcto. Los souvenirs son el 15% del presupuesto, asi que el resto de gastos son el 85%.",
    bad: "Calcula: 100% - 15% = 85% dedicado a entradas, autobus y comida."
  },
  q3: {
    ok: "Correcto. Si x estudiantes pagan 5 euros y el resto (30 − x) pagan 6 euros, la suma debe dar 165 euros. Otra forma es plantear 5x + 6x = 165 si trabajas solo con el coste diferencial.",
    bad: "Una ecuacion correcta seria: estudiantes de familia numerosa (x) a 5 euros, mas el resto a 6 euros. Total: 5x + 6(30 − x) = 165."
  },
  q4: {
    ok: "Correcto. A 4 km/h y 3,9 km recorren aproximadamente 1 hora aproximadamente. En minutos es 60 minutos, que equivale a 1 hora o 0,5 horas (segun interpretacion). Las opciones validas son 30 minutos si es media hora, o 1 hora y 60 minutos.",
    bad: "Usa la formula: tiempo = espacio / velocidad = 3,9 km / 4 km/h ≈ 1 hora (o 60 minutos, o 0,97 horas)."
  },
  q5: {
    ok: "Correcto. Un 20% de 2 horas son 24 minutos. La llegada prevista es 10:00, asi que llegan a las 10:20.",
    bad: "Calcula el 20% de 2 horas (duración del viaje): 0,20 × 2 = 0,4 horas = 24 minutos. Suma a 10:00."
  },
  q6: {
    ok: "Correcto. Del perimetro 88 = 2·l + 2·a y con la relacion de que l ≈ 2a (o datos especificos), obtienes 28 m de largo y 16 m de ancho, lo que en cm es 2800 y 1600.",
    bad: "Resuelve 2 · largo + 2 · ancho = 88. Usa la pista sobre la relacion entre largo y ancho."
  },
  q7: {
    ok: "Correcto. Con 1,5x + 1y = 10, si x = 6, entonces 1,5·6 = 9 y solo quedaria espacio para 1 foto mas. No es posible hacer mas de 6 fotos.",
    bad: "Sustituye valores en la ecuacion: si hace 6 fotos desde la Torre de las Velas, usa 1,5·6 = 9 minutos. Solo queda 1 minuto para mas fotos."
  },
  q8: {
    ok: "Correcto. Si se reduce a escala 1:50, entonces 34 m = 3400 cm → 3400/50 = 68 cm. Y 7 m = 700 cm → 700/50 = 14 cm.",
    bad: "La maqueta necesita una escala. Reduciendo a escala 1:50: largo 34 m → 68 cm, ancho 7 m → 14 cm."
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
    return "Excelente. Has resuelto todos los retos de la excursion con precision matematica.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas proporciones y calculo de tiempos, solo faltan detalles menores.";
  }

  if (score >= 4) {
    return "Buen avance. Repasa ecuaciones y proporciones para mejorar tus resultados.";
  }

  return "Sigue practicando. Lee cada dato de la excursion paso a paso y aplica las formulas correctamente.";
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
      expression = expression === "0" ? "pi" : expression + "pi";
      updateDisplay();
      return;
    }
    if (value === "sqrt(") {
      expression = (expression === "0" || justEvaluated) ? "sqrt(" : expression + "sqrt(";
      justEvaluated = false;
      updateDisplay();
      return;
    }
    if (operatorPattern.test(value)) {
      expression = operatorPattern.test(expression)
        ? expression.slice(0, -1) + value
        : expression + value;
      justEvaluated = false;
      updateDisplay();
      return;
    }
    expression = (expression === "0" && isDigit) ? value : expression + value;
    justEvaluated = false;
    updateDisplay();
  }

  function appendDecimal() {
    const match = expression.match(/([\d.]+)$/);
    if (match && match[0].includes(".")) { return; }
    if (justEvaluated) {
      expression = "0.";
      justEvaluated = false;
      updateDisplay();
      return;
    }
    expression += (expression === "0" || operatorPattern.test(expression) || expression.endsWith("("))
      ? "0." : ".";
    updateDisplay();
  }

  function toggleSign() {
    const match = expression.match(/(-?[\d.]+)$/);
    if (!match) { return; }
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
    if (key.classList.contains("calc-key-empty")) { return; }
    key.addEventListener("click", () => {
      const { action, value } = key.dataset;
      if (action === "clear") { clearAll(); return; }
      if (action === "equals") { evaluateExpression(); return; }
      if (action === "decimal") { appendDecimal(); return; }
      if (action === "toggleSign") { toggleSign(); return; }
      if (action === "sqrt") { appendValue("sqrt("); return; }
      if (action === "square") { appendValue("^2"); return; }
      if (action === "inverse") {
        expression = `(1/(${expression}))`;
        evaluateExpression();
        return;
      }
      if (typeof value === "string") { appendValue(value); }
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
