document.addEventListener("DOMContentLoaded", () => {
  const yearTarget = document.getElementById("yearText");
  if (yearTarget) {
    yearTarget.textContent = `Curso ${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`;
  }

  document.querySelectorAll(".resource-card.soon").forEach((card) => {
    card.addEventListener("click", () => {
      const button = card.querySelector(".resource-link.disabled");
      if (button) {
        button.textContent = "Disponible pronto";
        setTimeout(() => {
          button.textContent = "En preparación";
        }, 1400);
      }
    });
  });
});
