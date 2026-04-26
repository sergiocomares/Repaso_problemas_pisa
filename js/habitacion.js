const explanations = {
  q1: {
    ok: "Correcto. Dona el 25% y vende el 30%, en total 55%. Por tanto conserva el 45% de 80 libros.",
    bad: "Primero suma los porcentajes que no conserva: 25% + 30% = 55%. El resto es 45%."
  },
  q2: {
    ok: "Correcto. Las latas se modelan como cilindros y la caja como prisma rectangular.",
    bad: "Piensa en los cuerpos geométricos del dibujo: bote cilindrico y caja rectangular."
  },
  q3: {
    ok: "Correcto. Los angulos son Rosa 90 grados, Azul 144 grados, Verde 54 grados y Amarillo 72 grados.",
    bad: "Convierte cada frecuencia a angulo multiplicando por 360/20."
  },
  q4: {
    ok: "Correcto. Elena vende 24 libros y las agrupaciones validas con al menos 4 cajas son 4x6 y 6x4.",
    bad: "Calcula primero libros vendidos: 30% de 80 son 24. Luego busca repartos exactos usando al menos 4 cajas."
  },
  q5: {
    ok: "Correcto. De 2x + 2(x + 1) = 14 resulta x = 3. El largo es 3 m y el ancho 4 m.",
    bad: "Resuelve la ecuacion: 2x + 2x + 2 = 14, luego x = 3 y el ancho es x + 1."
  },
  q6: {
    ok: "Correcto. Con presupuesto 30 euros y precios 4 y 2, cumplen (5,5) y (6,3).",
    bad: "Sustituye cada pareja en 4x + 2y = 30 y comprueba cuales dan exactamente 30."
  },
  q7: {
    ok: "Correcto. Cada panel debe tener area 8/80 = 0,1 m². Solo 0,5 x 0,2 da 0,1.",
    bad: "Divide area total entre paneles: 8/80 = 0,1 m² por panel."
  },
  q8: {
    ok: "Correcto. El sistema es x + y = 12 y 8x + 12y = 150, equivalente a 4x + 6y = 75.",
    bad: "Una ecuacion cuenta articulos: x + y = 12. La otra cuenta dinero con precios 8 y 12."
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
    return "Excelente. Has razonado todas las situaciones de la habitacion de Elena con precision.";
  }

  if (score >= 6) {
    return "Muy bien. Dominas el contexto y solo necesitas pulir algunos detalles de calculo e interpretacion.";
  }

  if (score >= 4) {
    return "Buen avance. Te conviene repasar porcentajes, sistemas y lectura de condiciones en los enunciados.";
  }

  return "Sigue practicando. Ve pregunta por pregunta y relaciona cada dato del escenario con la operacion adecuada.";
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
