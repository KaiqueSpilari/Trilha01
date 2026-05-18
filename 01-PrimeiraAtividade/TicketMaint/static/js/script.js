document.addEventListener('DOMContentLoaded', () => {
  // Confirmação ao finalizar chamado
  document.querySelectorAll('form[action^="/tecnico/finalizar/"]').forEach(f => {
    f.addEventListener('submit', (e) => {
      const ok = confirm('Confirma finalização do chamado?');
      if (!ok) e.preventDefault();
    });
  });

  // Confirmação ao iniciar reparo (opcional)
  document.querySelectorAll('form[action^="/tecnico/iniciar/"]').forEach(f => {
    f.addEventListener('submit', (e) => {
      const ok = confirm('Iniciar reparo para este chamado?');
      if (!ok) e.preventDefault();
    });
  });

  // Foco no primeiro input da página (melhora usabilidade em tablets)
  const firstInput = document.querySelector('input, textarea');
  if (firstInput) firstInput.focus();

  // Submeter busca ao pressionar Enter (melhora UX)
  document.querySelectorAll('form.filters input').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.closest('form').requestSubmit();
      }
    });
  });
});
