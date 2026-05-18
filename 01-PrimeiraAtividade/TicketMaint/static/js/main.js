document.addEventListener("DOMContentLoaded", () => {
  // pequena interação futura: confirmações
  document.querySelectorAll("form").forEach((f) => {
    f.addEventListener("submit", () => {
      // pode adicionar validações JS aqui
    });
  });
});
