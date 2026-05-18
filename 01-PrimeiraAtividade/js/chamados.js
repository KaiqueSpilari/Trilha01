(function () {
  const state = {
    search: "",
    status: "Todos",
    priority: "Todas",
  };

  function renderList() {
    const root = document.getElementById("ticketList");
    const tickets = window.TicketMaintStore.getTickets();

    const filtered = tickets.filter((ticket) => {
      const byStatus =
        state.status === "Todos" || ticket.status === state.status;
      const byPriority =
        state.priority === "Todas" || ticket.priority === state.priority;
      const haystack =
        `${ticket.id} ${ticket.machine} ${ticket.sector} ${ticket.description} ${ticket.requester}`.toLowerCase();
      const bySearch = !state.search || haystack.includes(state.search);
      return byStatus && byPriority && bySearch;
    });

    if (!filtered.length) {
      root.innerHTML = "<p class='empty-state'>Nenhum chamado encontrado.</p>";
      return;
    }

    root.innerHTML = filtered
      .map(
        (ticket) => `
          <article class="ticket-card">
            <div class="ticket-card-top">
              <h3>Chamado #${ticket.id}</h3>
              <span class="pill ${window.TicketMaintUI.statusClass(ticket.status)}">${ticket.status}</span>
            </div>
            <p class="ticket-machine">${ticket.machine} <span>${ticket.sector}</span></p>
            <p>${ticket.description}</p>
            <div class="ticket-meta">
              <span class="pill ${window.TicketMaintUI.priorityClass(ticket.priority)}">${ticket.priority}</span>
              <span>Solicitante: ${ticket.requester}</span>
              <span>Atualizado: ${window.TicketMaintUI.formatDateTime(ticket.updatedAt)}</span>
            </div>
          </article>
        `,
      )
      .join("");
  }

  function bindForm() {
    const form = document.getElementById("ticketForm");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);

      const payload = {
        machine: (data.get("machine") || "").toString().trim(),
        sector: (data.get("sector") || "").toString().trim(),
        priority: (data.get("priority") || "Media").toString(),
        requester: (data.get("requester") || "").toString().trim(),
        description: (data.get("description") || "").toString().trim(),
        status: "Aberto",
        downtimeMin: 0,
      };

      const missing = Object.values(payload).some(
        (item) => typeof item === "string" && !item,
      );
      if (missing) {
        window.TicketMaintUI.toast(
          "Preencha todos os campos obrigatorios.",
          "warn",
        );
        return;
      }

      const created = window.TicketMaintStore.addTicket(payload);
      window.TicketMaintUI.toast(
        `Chamado #${created.id} aberto com sucesso.`,
        "ok",
      );
      form.reset();
      renderList();
    });
  }

  function bindFilters() {
    document
      .getElementById("searchTicket")
      .addEventListener("input", (event) => {
        state.search = event.target.value.trim().toLowerCase();
        renderList();
      });

    document
      .getElementById("filterStatus")
      .addEventListener("change", (event) => {
        state.status = event.target.value;
        renderList();
      });

    document
      .getElementById("filterPriority")
      .addEventListener("change", (event) => {
        state.priority = event.target.value;
        renderList();
      });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const session = window.TicketMaintAuth.guardPage();
    if (!session) return;

    window.TicketMaintUI.setupAppShell("chamados");
    bindForm();
    bindFilters();
    renderList();

    window.addEventListener("storage", renderList);
    window.addEventListener("tm-data-updated", renderList);
  });
})();
