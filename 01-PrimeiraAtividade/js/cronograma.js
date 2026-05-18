(function () {
  const state = {
    search: "",
    status: "Todos",
  };

  function renderTable() {
    const tbody = document.getElementById("scheduleTableBody");
    const entries = window.TicketMaintStore.getSchedule();

    const filtered = entries.filter((entry) => {
      const byStatus =
        state.status === "Todos" || entry.status === state.status;
      const haystack =
        `${entry.machine} ${entry.maintenanceType} ${entry.technician} ${entry.notes}`.toLowerCase();
      const bySearch = !state.search || haystack.includes(state.search);
      return byStatus && bySearch;
    });

    if (!filtered.length) {
      tbody.innerHTML =
        "<tr><td colspan='8' class='empty-row'>Nenhum item no cronograma.</td></tr>";
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (entry) => `
          <tr data-id="${entry.id}">
            <td>${window.TicketMaintUI.formatDate(entry.date)}</td>
            <td>${entry.machine}</td>
            <td>${entry.maintenanceType}</td>
            <td>${entry.technician}</td>
            <td>${entry.durationHours}h</td>
            <td>${entry.notes}</td>
            <td>
              <select data-field="status">
                <option value="Planejada" ${entry.status === "Planejada" ? "selected" : ""}>Planejada</option>
                <option value="Executando" ${entry.status === "Executando" ? "selected" : ""}>Executando</option>
                <option value="Concluido" ${entry.status === "Concluido" ? "selected" : ""}>Concluido</option>
                <option value="Atrasada" ${entry.status === "Atrasada" ? "selected" : ""}>Atrasada</option>
              </select>
            </td>
            <td class="actions-col">
              <button class="mini-btn" data-action="save">Salvar</button>
              <button class="mini-btn danger" data-action="remove">Excluir</button>
            </td>
          </tr>
        `,
      )
      .join("");
  }

  function bindForm() {
    const form = document.getElementById("scheduleForm");
    const technicianSelect = form.querySelector("select[name='technician']");

    technicianSelect.innerHTML = window.TicketMaintStore.TECHNICIANS.map(
      (name) => `<option value='${name}'>${name}</option>`,
    ).join("");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);

      const payload = {
        machine: (data.get("machine") || "").toString().trim(),
        maintenanceType: (data.get("maintenanceType") || "").toString(),
        technician: (data.get("technician") || "").toString(),
        date: (data.get("date") || "").toString(),
        durationHours: Number(data.get("durationHours") || 0),
        notes: (data.get("notes") || "").toString().trim(),
        status: "Planejada",
      };

      const invalid =
        !payload.machine ||
        !payload.date ||
        !payload.maintenanceType ||
        !payload.notes ||
        payload.durationHours <= 0;
      if (invalid) {
        window.TicketMaintUI.toast(
          "Preencha os campos obrigatorios do cronograma.",
          "warn",
        );
        return;
      }

      window.TicketMaintStore.addSchedule(payload);
      window.TicketMaintUI.toast(
        "Atividade de manutencao adicionada ao cronograma.",
        "ok",
      );
      form.reset();
      renderTable();
    });
  }

  function bindToolbar() {
    document
      .getElementById("scheduleSearch")
      .addEventListener("input", (event) => {
        state.search = event.target.value.trim().toLowerCase();
        renderTable();
      });

    document
      .getElementById("scheduleStatusFilter")
      .addEventListener("change", (event) => {
        state.status = event.target.value;
        renderTable();
      });
  }

  function bindRowActions() {
    document
      .getElementById("scheduleTableBody")
      .addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;

        const row = button.closest("tr");
        const id = Number(row.dataset.id);

        if (button.dataset.action === "remove") {
          window.TicketMaintStore.removeSchedule(id);
          window.TicketMaintUI.toast("Item removido do cronograma.", "warn");
          renderTable();
          return;
        }

        if (button.dataset.action === "save") {
          const status = row.querySelector("select[data-field='status']").value;
          window.TicketMaintStore.updateSchedule(id, { status });
          window.TicketMaintUI.toast("Status do cronograma atualizado.", "ok");
          renderTable();
        }
      });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const session = window.TicketMaintAuth.guardPage();
    if (!session) return;

    window.TicketMaintUI.setupAppShell("cronograma");
    bindForm();
    bindToolbar();
    bindRowActions();
    renderTable();

    window.addEventListener("storage", renderTable);
    window.addEventListener("tm-data-updated", renderTable);
  });
})();
