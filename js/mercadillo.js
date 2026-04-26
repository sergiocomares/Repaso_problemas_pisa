const explanations = {
  q1: {
    ok: "Correcto. El aceite suma 6 + 7 + 7,5 = 20,5 litros y el sábado la diferencia entre almendras y ajos es 5 − 4 = 1 kg.",
    bad: "Revisa las sumas del fin de semana y compara las cantidades del sábado entre almendras y ajos."
  },
  q2: {
    ok: "Correcto. Cada bolsa de ajos pesa 250 g. El sábado se venden 4 kg = 4000 g, así que 4000/250 = 16 bolsas.",
    bad: "Primero calcula el peso de una bolsa de ajos y después divide los 4 kg del sábado entre ese peso."
  },
  q3: {
    ok: "Correcto. Para 60 personas hay que multiplicar por 15 la receta de 4 personas: 100 x 15 = 1500 ml = 1,5 dm³.",
    bad: "Escala la receta con el factor 60/4 = 15 y luego convierte mililitros a dm³ si hace falta."
  },
  q4: {
    ok: "Correcto. El radio es 4 cm y el vaso se llena a 2/3 de 15 cm, es decir, 10 cm. El volumen es 3,14 x 16 x 10 = 502,4 cm³.",
    bad: "Recuerda que diámetro 8 cm implica radio 4 cm, y que solo se llena dos tercios de la altura."
  },
  q5: {
    ok: "Correcto. y = 145x + 75 es una recta creciente con ordenada en el origen 75, así que corresponde a la gráfica D.",
    bad: "Busca una recta, no una curva, con pendiente positiva y que empiece en 75 euros cuando x = 0."
  },
  q6: {
    ok: "Correcto. Si 145x + 75 = 1090, entonces 145x = 1015 y x = 7 m².",
    bad: "Sustituye 1090 en la fórmula y despeja x paso a paso."
  },
  q7: {
    ok: "Correcto. Las cajas ocupan rectángulos y las botellas y vasos ocupan bases circulares sobre la mesa.",
    bad: "La pregunta pide superficie ocupada, así que debes pensar en figuras planas, no en volúmenes."
  },
  q8: {
    ok: "Correcto. El sistema original es x + y = 68 y 9x + 6y = 477. Si divides la segunda ecuación entre 3 y sustituyes y = 68 − x, obtienes 3x + 2y = 159.",
    bad: "Una ecuación cuenta botellas y la otra suma el dinero total usando 9 euros y 6 euros por botella."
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
    return "Excelente. Has resuelto con precisión los problemas del mercadillo ecológico.";
  }

  if (score >= 6) {
    return "Muy buen trabajo. Dominas bien gráficas, unidades, funciones y sistemas de ecuaciones.";
  }

  if (score >= 4) {
    return "Buen avance. Conviene repasar conversiones y el planteamiento algebraico para afinar más.";
  }

  return "Sigue practicando. Lee cada dato con calma y decide primero qué relación matemática representa cada situación.";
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
