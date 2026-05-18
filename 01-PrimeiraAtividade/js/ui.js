(function () {
  function formatDateTime(timestamp) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatDate(dateValue) {
    return new Date(`${dateValue}T00:00:00`).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  function statusClass(status) {
    const map = {
      Aberto: "status-open",
      "Em andamento": "status-progress",
      Concluido: "status-done",
      Planejada: "status-planned",
      Executando: "status-progress",
      Atrasada: "status-delayed",
    };
    return map[status] || "status-neutral";
  }

  function priorityClass(priority) {
    const map = {
      Critica: "priority-critical",
      Alta: "priority-high",
      Media: "priority-medium",
      Baixa: "priority-low",
    };
    return map[priority] || "priority-medium";
  }

  function toast(message, tone = "ok") {
    const target = document.getElementById("toastContainer");
    if (!target) return;

    const node = document.createElement("div");
    node.className = `toast ${tone}`;
    node.textContent = message;
    target.appendChild(node);

    window.setTimeout(() => {
      node.classList.add("out");
      window.setTimeout(() => node.remove(), 240);
    }, 2800);
  }

  function setupAppShell(activePage) {
    const user = window.TicketMaintStore.getSession();
    if (!user) return;

    const name = document.getElementById("currentUserName");
    const role = document.getElementById("currentUserRole");
    const dateBadge = document.getElementById("currentDateBadge");

    if (name) name.textContent = user.name;
    if (role) role.textContent = user.role;
    if (dateBadge) {
      dateBadge.textContent = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
      });
    }

    const links = Array.from(document.querySelectorAll("[data-nav]"));
    links.forEach((link) => {
      if (link.dataset.nav === activePage) {
        link.classList.add("active");
      }
    });

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        window.TicketMaintStore.clearSession();
        window.location.href = "index.html";
      });
    }

    const sidebar = document.getElementById("sidebar");
    const toggle = document.getElementById("sidebarToggle");

    if (sidebar && toggle) {
      toggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
      });

      document.querySelectorAll("#sidebar a").forEach((link) => {
        link.addEventListener("click", () => sidebar.classList.remove("open"));
      });
    }
  }

  window.TicketMaintUI = {
    formatDate,
    formatDateTime,
    statusClass,
    priorityClass,
    toast,
    setupAppShell,
  };
})();
