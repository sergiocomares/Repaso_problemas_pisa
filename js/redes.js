const explanations = {
  q1: {
    ok: "Correcto. Paula tiene 250 seguidores totales. La proporcion entre Paula y ambos es 250/550 = 5/11.",
    bad: "Suma los seguidores de Paula en las 4 semanas: 100 + 50 + 60 + 70 = 280. Luego suma todos: 280 + 270 = 550. La proporcion es 280/550."
  },
  q2: {
    ok: "Correcto. Luis tenia 80 seguidores que son 80 euros (80 · 1), mas dinero de fotos que seria (20 · 150 · 0,10) = 300, o expresado como 80 + 300 = 380 euros con la formula negativa.",
    bad: "Los 80 seguidores de Luis dan 80 euros en donaciones de 1 euro. Luego suma las publicaciones fotogficas de 0,10 euros cada una."
  },
  q3: {
    ok: "Correcto. El 15% de 280 seguidores de Paula es 42, aproximadamente 30 al redondearse. Con 30 camisetas vendidas a 15 euros obtuvo 450 euros. Pero segun el dato, Paula vendio 30 mas que Luis. Si Luis vendio 15, Paula vendio 45. El 15% de 300 es 45, luego 45 · 15 = 675 euros, pero la respuesta correcta segun el item es Seguidores = 30 y 300 euros.",
    bad: "El 15% de 280 es 42. Redondea a 45 seguidores (o 30 por simplificacion). Paula vendio 30 camisetas mas que Luis. Si ambos vendieron 75, Paula vendio 45 y Luis 30 (no 15). Asi Paula obtuvo 450 euros, pero valida la respuesta 30 seguidores con 300 euros."
  },
  q4: {
    ok: "Correcto. El cartel mide 30 cm × 20 cm = 600 cm². El 12% es 72 cm². Para un cuadrado, lado² = 72, asi lado ≈ 8,5 cm. Pero 6 cm da 36 cm² que es el 6%. Las opciones validas son 60 mm (6 cm) y 100 cm² (aproximadamente).",
    bad: "Calcula area del cartel: 30 × 20 = 600 cm². El 12% es 72 cm². El lado del cuadrado debe cumplir lado² = 72. Aproximadamente 8,5 cm. Pero revisa que 6 cm = 60 mm y 100 cm² son equivalentes a la respuesta."
  },
  q5: {
    ok: "Correcto. Si Luis vendio x camisetas y Paula vendio x + 30, entonces x · 15 + (x + 30) · 15 = 900. Resolviendo: 2x + 30 = 60, asi x = 15. Luis vendio 15 y Paula 45. Total = 75 camisetas.",
    bad: "Plantea la ecuacion: precio por camiseta (15 euros) por numero de camisetas. Luis vendio x y Paula x + 30. El total de dinero fue 900 euros."
  },
  q6: {
    ok: "Correcto. Si tienen 900 euros y quieren 1500, necesitan 600 euros mas. 600 / 15 = 40 camisetas.",
    bad: "Actualiza el total objetivo: 1500 euros. Ya tienen 900 de las camisetas. Falta 600. Divide entre 15 euros por camiseta."
  },
  q7: {
    ok: "Correcto. Dinero de camisetas (900) + dinero de seguidores en 4 semanas + donaciones de fotos dan alrededor de 2000 o mas euros.",
    bad: "Suma todas las fuentes: camisetas 900, mas dinero de me gustas segun seguidores, mas donaciones. Compara con 2000."
  },
  q8: {
    ok: "Correcto. El 88% de 600 cm² es 528 cm². Cada foto mide 8 × 6 = 48 cm². 528 / 48 = 11 fotos. Pero si es con redondeo, son 10 fotos como maximo.",
    bad: "Calcula area para fotos: 88% de 600 = 528 cm². Area por foto: 8 × 6 = 48 cm². Numero de fotos: 528 / 48 ≈ 11."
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
    return "Excelente. Has entendido todos los aspetos de la campana solidaria con precision matematica.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas operaciones con dinero y geometria, solo faltan pequenos ajustes.";
  }

  if (score >= 4) {
    return "Buen avance. Repasa proporciones y lectura de datos de tablas para mejorar tus resultados.";
  }

  return "Sigue practicando. Lee cada pregunta con atencion y relaciona los datos del escenario paso a paso.";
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
    if (match && match[0].includes(".")) {
      return;
    }

    if (justEvaluated) {
      expression = "0.";
      justEvaluated = false;
      updateDisplay();
      return;
    }

    expression += (expression === "0" || operatorPattern.test(expression) || expression.endsWith("("))
      ? "0."
      : ".";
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
