const explanations = {
  q1: {
    ok: "Correcto. Tomates: 35 + 50 + 45 = 130 kg y en mayo el total es 50 + 30 + 20 = 100 kg.",
    bad: "Revisa sumas por meses y por tipo de hortaliza antes de comparar afirmaciones."
  },
  q2: {
    ok: "Correcto. Cada tomate pesa 250 g (200 g + 50 g). En mayo hay 50 kg = 50000 g, por tanto 50000/250 = 200 tomates.",
    bad: "Convierte 50 kg a gramos y divide entre el peso de un tomate (250 g)."
  },
  q3: {
    ok: "Correcto. Para 60 personas multiplicas por 15 la receta de 4 personas: 30 ml x 15 = 450 ml = 0,45 dm³.",
    bad: "Escala la receta: 60/4 = 15. Multiplica el vinagre por 15 y convierte ml a dm³ si hace falta."
  },
  q4: {
    ok: "Correcto. Área total: 20 x 10 = 200 m². Área cultivada: 2 x pi x 5² = 157 m². No cultivada: 200 - 157 = 43 m².",
    bad: "Primero calcula el área del rectángulo total y luego resta el área de los dos círculos cultivados."
  },
  q5: {
    ok: "Correcto. La fórmula x = 10t + 20 pasa por (0,20) y (6,80), por eso la gráfica válida es la D.",
    bad: "Comprueba puntos clave de la recta: cuando t = 0, x = 20; cuando t = 6, x = 80."
  },
  q6: {
    ok: "Correcto. Si 10t + 20 = 40, entonces 10t = 20 y t = 2 semanas.",
    bad: "Sustituye 40 en la fórmula y despeja t paso a paso."
  },
  q7: {
    ok: "Correcto. Para capacidad se necesita volumen y el bidón tiene forma de cilindro.",
    bad: "Si quieres saber cuánta agua cabe, debes usar una fórmula de volumen, no de superficie."
  },
  q8: {
    ok: "Correcto. Con lunes x y jueves 3x, sumando el resto de días: x + 3x + 22 = 44, que equivale a 4x + 22 = 44.",
    bad: "Suma los valores conocidos de lluvia y usa que el jueves es triple del lunes."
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
    return "Excelente. Has aplicado muy bien las matemáticas al contexto del huerto escolar.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas interpretación de datos y cálculo con unidades.";
  }

  if (score >= 4) {
    return "Buen avance. Conviene repasar ecuaciones y conversiones de unidades para afinar resultados.";
  }

  return "Sigue practicando. Relaciona cada pregunta con el dato exacto del enunciado antes de operar.";
}

document.addEventListener("DOMContentLoaded", () => {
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
