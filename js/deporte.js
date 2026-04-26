const explanations = {
  q1: {
    ok: "Correcto. 12 es la mitad de 24, y 8 es la tercera parte de 24.",
    bad: "Revisa comparando valores: baloncesto 12, natación 24, tenis 8 y patinaje 6."
  },
  q2: {
    ok: "Correcto. Patinaje es 6 de 50: 6/50 = 0,12 = 12%.",
    bad: "Calcula el porcentaje con la fracción 6/50 y pásala a porcentaje."
  },
  q3: {
    ok: "Correcto. 2 horas de baloncesto son 2 × 344 = 688 calorías y 90 minutos de natación son 90 × 6 = 540 calorías.",
    bad: "Comprueba cada opción respetando unidades: por hora o por minuto según el deporte."
  },
  q4: {
    ok: "Correcto. 40% + 30% + 17,5% = 87,5%. El resto es 12,5% para natación.",
    bad: "Suma los porcentajes conocidos y réstalos a 100%."
  },
  q5: {
    ok: "Correcto. Resolviendo el sistema se obtiene x = 120 y y = 95. Son 120 min nadando y 95 min patinando.",
    bad: "Sustituye en el sistema: x + y = 215 y 6x + 8y = 1480."
  },
  q6: {
    ok: "Correcto. Longitud = 2 × 3,14 × 2 = 12,56 m.",
    bad: "Usa la fórmula de circunferencia con radio 2 m y pi = 3,14."
  },
  q7: {
    ok: "Correcto. Con 2 m de margen por cada lado: (28 + 4) × (16 + 4) = 32 × 20 = 640 m².",
    bad: "Recuerda sumar la zona de seguridad en ambos lados del largo y del ancho."
  },
  q8: {
    ok: "Correcto. El sistema correcto es x + y = 19 y 2x + 3y = 42, y su forma despejada también es válida.",
    bad: "Relaciona una ecuación con número de canastas y otra con puntos totales."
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
    return "Excelente. Has resuelto todos los retos deportivos con razonamiento matemático preciso.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas bien porcentajes, ecuaciones y geometría.";
  }

  if (score >= 4) {
    return "Buen avance. Repasa conversiones de unidades y planteamiento de sistemas para mejorar aún más.";
  }

  return "Sigue practicando. Lee los datos despacio y traduce cada situación a operaciones claras."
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
