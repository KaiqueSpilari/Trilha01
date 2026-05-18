(function () {
  const NEXT_PAGE_KEY = "tm_next_page";
  const ALLOWED_PAGES = [
    "dashboard.html",
    "chamados.html",
    "tecnico.html",
    "cronograma.html",
  ];

  function getRoleDefaultPage(role) {
    return role === "Tecnico" ? "tecnico.html" : "dashboard.html";
  }

  function getPendingPage() {
    const candidate = sessionStorage.getItem(NEXT_PAGE_KEY);
    if (!candidate || !ALLOWED_PAGES.includes(candidate)) return null;
    return candidate;
  }

  function consumePendingPage() {
    const page = getPendingPage();
    if (page) sessionStorage.removeItem(NEXT_PAGE_KEY);
    return page;
  }

  function getCurrentPageName() {
    const parts = window.location.pathname.split("/");
    return parts[parts.length - 1] || "index.html";
  }

  function guardPage() {
    const session = window.TicketMaintStore.getSession();
    if (!session) {
      const page = getCurrentPageName();
      if (ALLOWED_PAGES.includes(page)) {
        sessionStorage.setItem(NEXT_PAGE_KEY, page);
      }
      window.location.href = "index.html";
      return null;
    }
    return session;
  }

  function initLoginPage() {
    const session = window.TicketMaintStore.getSession();
    if (session) {
      const nextPage = consumePendingPage();
      window.location.href = nextPage || getRoleDefaultPage(session.role);
      return;
    }

    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const name = (formData.get("name") || "").toString().trim();
      const role = (formData.get("role") || "Operador").toString();
      const shift = (formData.get("shift") || "A").toString();

      if (!name || name.length < 3) {
        window.TicketMaintUI.toast(
          "Informe um nome valido com ao menos 3 caracteres.",
          "warn",
        );
        return;
      }

      window.TicketMaintStore.setSession({
        name,
        role,
        shift,
        loggedAt: Date.now(),
      });

      const nextPage = consumePendingPage();
      window.location.href = nextPage || getRoleDefaultPage(role);
    });
  }

  window.TicketMaintAuth = {
    guardPage,
    initLoginPage,
  };
})();
