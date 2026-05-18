(function () {
  const state = {
    search: "",
    status: "Todos",
    assigned: "Todos",
  };

  function technicianOptions(selected) {
    return ["", ...window.TicketMaintStore.TECHNICIANS]
      .map((name) => {
        const label = name || "Nao atribuido";
        return `<option value="${name}" ${selected === name ? "selected" : ""}>${label}</option>`;
      })
      .join("");
  }

  function renderTickets() {
    const wrapper = document.getElementById("techTickets");
    const tickets = window.TicketMaintStore.getTickets();

    const filtered = tickets.filter((ticket) => {
      const byStatus =
        state.status === "Todos" || ticket.status === state.status;
      const byAssigned =
        state.assigned === "Todos" ||
        (ticket.technician || "") === state.assigned;
      const text =
        `${ticket.id} ${ticket.machine} ${ticket.sector} ${ticket.description}`.toLowerCase();
      const bySearch = !state.search || text.includes(state.search);
      return byStatus && byAssigned && bySearch;
    });

    if (!filtered.length) {
      wrapper.innerHTML =
        "<p class='empty-state'>Sem chamados para os filtros aplicados.</p>";
      return;
    }

    wrapper.innerHTML = filtered
      .map(
        (ticket) => `
          <article class="tech-card" data-id="${ticket.id}">
            <div class="tech-card-header">
              <h3>#${ticket.id} - ${ticket.machine}</h3>
              <span class="pill ${window.TicketMaintUI.statusClass(ticket.status)}">${ticket.status}</span>
            </div>
            <p>${ticket.description}</p>
            <div class="tech-grid">
              <label>
                Tecnico
                <select data-field="technician">
                  ${technicianOptions(ticket.technician)}
                </select>
              </label>
              <label>
                Status
                <select data-field="status">
                  <option value="Aberto" ${ticket.status === "Aberto" ? "selected" : ""}>Aberto</option>
                  <option value="Em andamento" ${ticket.status === "Em andamento" ? "selected" : ""}>Em andamento</option>
                  <option value="Concluido" ${ticket.status === "Concluido" ? "selected" : ""}>Concluido</option>
                </select>
              </label>
              <label>
                Downtime (min)
                <input data-field="downtimeMin" type="number" min="0" value="${Number(ticket.downtimeMin || 0)}" />
              </label>
            </div>
            <button class="primary-btn" data-action="save">Salvar alteracoes</button>
          </article>
        `,
      )
      .join("");
  }

  function bindToolbar() {
    const assignedSelect = document.getElementById("techFilterAssigned");
    assignedSelect.innerHTML = [
      "<option value='Todos'>Todos os tecnicos</option>",
      ...window.TicketMaintStore.TECHNICIANS.map(
        (name) => `<option value='${name}'>${name}</option>`,
      ),
    ].join("");

    document.getElementById("techSearch").addEventListener("input", (event) => {
      state.search = event.target.value.trim().toLowerCase();
      renderTickets();
    });

    document
      .getElementById("techFilterStatus")
      .addEventListener("change", (event) => {
        state.status = event.target.value;
        renderTickets();
      });

    assignedSelect.addEventListener("change", (event) => {
      state.assigned = event.target.value;
      renderTickets();
    });
  }

  function bindActions() {
    document
      .getElementById("techTickets")
      .addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action='save']");
        if (!button) return;

        const card = button.closest(".tech-card");
        const ticketId = Number(card.dataset.id);

        const technician = card.querySelector(
          "[data-field='technician']",
        ).value;
        const status = card.querySelector("[data-field='status']").value;
        const downtimeMin = Number(
          card.querySelector("[data-field='downtimeMin']").value || 0,
        );

        window.TicketMaintStore.updateTicket(ticketId, {
          technician,
          status,
          downtimeMin,
        });

        window.TicketMaintUI.toast(
          `Chamado #${ticketId} atualizado com sucesso.`,
          "ok",
        );
        renderTickets();
      });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const session = window.TicketMaintAuth.guardPage();
    if (!session) return;

    window.TicketMaintUI.setupAppShell("tecnico");
    bindToolbar();
    bindActions();
    renderTickets();

    window.addEventListener("storage", renderTickets);
    window.addEventListener("tm-data-updated", renderTickets);
  });
})();
