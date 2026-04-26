const explanations = {
  q1: {
    ok: "Correcto. El 20% de 1,5 euros es 0,3 euros, así que el refresco pasa a costar 1,2 euros. También puede interpretarse como pagar el 80% del precio.",
    bad: "Revisa el descuento. Un 20% de 1,5 euros es 0,3 euros. Por tanto, el precio final es 1,2 euros."
  },
  q2: {
    ok: "Correcto. El cambio se calcula restando del dinero entregado el coste total de la compra. Puede escribirse con paréntesis o restando término a término.",
    bad: "Para calcular la devolución hay que hacer dinero entregado menos coste total de la compra."
  },
  q3: {
    ok: "Correcto. El mayor número de cajas iguales sale buscando el mayor divisor común de 50 y 20, que es 10. Así, en cada caja van 5 bocadillos y 2 refrescos.",
    bad: "Piensa en el mayor número de cajas iguales posible. Debes repartir 50 y 20 usando un divisor común lo más grande posible."
  },
  q4: {
    ok: "Correcto. Si el batido vale x y el bocadillo vale x + 1, entonces x + (x + 1) = 3. Sale x = 1 euro (batido) y el bocadillo vale 2 euros, así que es el doble del batido.",
    bad: "Plantea los dos datos: juntos cuestan 3 euros y el bocadillo cuesta 1 euro más. El batido vale 1 euro y el bocadillo 2 euros."
  },
  q5: {
    ok: "Correcto. Las cajas representadas tienen forma de prisma rectangular.",
    bad: "Fíjate en las caras de la caja: son rectangulares, no curvas ni triangulares."
  },
  q6: {
    ok: "Correcto. Si área = largo × ancho, entonces ancho = 1,5 ÷ 1,25 = 1,2 m.",
    bad: "Usa la fórmula al revés: ancho = área ÷ largo = 1,5 ÷ 1,25 = 1,2 m."
  },
  q7: {
    ok: "Correcto. Con 5 bocadillos grandes ya lleva 12,5 euros. Luego hay que comprobar qué combinaciones hacen que el total sea al menos 20 euros.",
    bad: "Empieza por 5 × 2,5 = 12,5. Después suma cada combinación y comprueba si llega como mínimo a 20 euros."
  },
  q8: {
    ok: "Correcto. Si x son bocadillos grandes y y refrescos, el sistema es 2,5x + 1,5y = 40 y x + y = 20.",
    bad: "Define bien las variables: x (bocadillos grandes) e y (refrescos). Debe cumplirse x + y = 20 y 2,5x + 1,5y = 40."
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
    return "Excelente. Has interpretado muy bien la información y has resuelto todas las situaciones.";
  }

  if (score >= 6) {
    return "Muy bien. Dominas bastante el formato y solo necesitas afinar algunos detalles.";
  }

  if (score >= 4) {
    return "Vas avanzando. Conviene repasar cómo interpretar descuentos, expresiones y problemas de reparto.";
  }

  return "Toca seguir practicando. Lee con calma cada dato y piensa qué operación representa realmente la situación.";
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
        throw new Error("Resultado inválido");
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
