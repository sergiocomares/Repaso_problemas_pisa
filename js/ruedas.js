const explanations = {
  q1: {
    ok: "Correcto. El coche lo usan 24, que es el triple de 8; y el patinete lo usan 6, que es la mitad de 12.",
    bad: "Compara las cantidades de la tabla: bicicleta 8, moto 12, patinete 6 y coche 24."
  },
  q2: {
    ok: "Correcto. 6 de 50 equivalen a 6/50 = 0,12 = 12%.",
    bad: "Calcula el porcentaje con la fracción patinete/total: 6/50."
  },
  q3: {
    ok: "Correcto. 3 horas de coche son 3 x 115 = 345 km, y 2 horas de moto son 2 x 70 = 140 km.",
    bad: "Revisa cada opción respetando si la velocidad está en metros por segundo o en kilómetros por hora."
  },
  q4: {
    ok: "Correcto. 35% + 15% + 27,5% = 77,5%. El coche representa el 22,5% restante.",
    bad: "Suma los porcentajes conocidos del gráfico y resta el resultado a 100%."
  },
  q5: {
    ok: "Correcto. Si x es tiempo en moto e y en coche, del sistema sale x = 1 e y = 2.",
    bad: "Resuelve el sistema: x + y = 3 y 70x + 115y = 300."
  },
  q6: {
    ok: "Correcto. El diámetro es 6 m, así que el radio es 3 m. La longitud es 2 x 3,14 x 3 = 18,84 m.",
    bad: "Recuerda que el radio es la mitad del diámetro. Luego usa la fórmula de la circunferencia."
  },
  q7: {
    ok: "Correcto. Toda la zona exterior es un rectángulo de 19 x 16, así que el área total es 304 m².",
    bad: "La pregunta pide el área total de toda la zona, así que basta con calcular el rectángulo exterior."
  },
  q8: {
    ok: "Correcto. Los datos conocidos suman 93. Si el jueves es y, el domingo es 3y, por eso 93 + 4y = 137.",
    bad: "Suma primero lunes, martes, miércoles, viernes y sábado. Después añade jueves y domingo, sabiendo que domingo = 3 x jueves."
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
    return "Excelente. Has interpretado con precisión todos los datos de movilidad y transporte.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas proporciones, porcentajes y relaciones entre espacio, tiempo y velocidad.";
  }

  if (score >= 4) {
    return "Buen avance. Conviene repasar conversiones de unidades y planteamiento de ecuaciones para afinar más.";
  }

  return "Sigue practicando. Lee cada dato con calma y traduce cada situación a una operación o ecuación clara.";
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
