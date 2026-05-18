(function () {
  const state = {
    search: "",
    status: "Todos",
  };

  function groupByStatus(tickets) {
    return tickets.reduce(
      (acc, ticket) => {
        if (ticket.status === "Aberto") acc.open += 1;
        if (ticket.status === "Em andamento") acc.progress += 1;
        if (ticket.status === "Concluido") acc.done += 1;
        return acc;
      },
      { open: 0, progress: 0, done: 0 },
    );
  }

  function drawDonut(canvas, values, colors) {
    const ctx = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const total = values.reduce((sum, value) => sum + value, 0) || 1;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.32;
    const thickness = radius * 0.4;

    let start = -Math.PI / 2;
    values.forEach((value, index) => {
      const angle = (value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.strokeStyle = colors[index];
      ctx.lineWidth = thickness;
      ctx.lineCap = "round";
      ctx.arc(cx, cy, radius, start, start + angle);
      ctx.stroke();
      start += angle;
    });

    ctx.fillStyle = "#c6d9ff";
    ctx.font = "700 28px Rajdhani, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(total), cx, cy + 8);

    ctx.fillStyle = "#7f93b7";
    ctx.font = "500 12px Rajdhani, sans-serif";
    ctx.fillText("Chamados", cx, cy + 26);
  }

  function drawBars(canvas, labels, values) {
    const ctx = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const max = Math.max(...values, 1);
    const chartHeight = height - 48;
    const chartWidth = width - 48;
    const barSpace = chartWidth / Math.max(values.length, 1);

    values.forEach((value, index) => {
      const x = 26 + index * barSpace + 8;
      const w = Math.max(barSpace - 18, 18);
      const h = (value / max) * (chartHeight - 26);
      const y = chartHeight - h;

      const grad = ctx.createLinearGradient(0, y, 0, chartHeight);
      grad.addColorStop(0, "#3aa0ff");
      grad.addColorStop(1, "#1b4d9d");

      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = "#d7e6ff";
      ctx.font = "600 12px Rajdhani, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(value), x + w / 2, y - 6);

      ctx.fillStyle = "#8da7d6";
      ctx.font = "500 11px Rajdhani, sans-serif";
      ctx.fillText(labels[index], x + w / 2, chartHeight + 16);
    });
  }

  function renderKpis(tickets) {
    const status = groupByStatus(tickets);
    const critical = tickets.filter(
      (ticket) => ticket.priority === "Critica",
    ).length;
    const totalDowntime = tickets.reduce(
      (sum, ticket) => sum + Number(ticket.downtimeMin || 0),
      0,
    );

    document.getElementById("kpiTotal").textContent = String(tickets.length);
    document.getElementById("kpiOpen").textContent = String(status.open);
    document.getElementById("kpiCritical").textContent = String(critical);
    document.getElementById("kpiDowntime").textContent = `${totalDowntime} min`;

    const donut = document.getElementById("statusChart");
    drawDonut(
      donut,
      [status.open, status.progress, status.done],
      ["#6aa9ff", "#f7a84a", "#3dd89d"],
    );

    const machineCount = tickets.reduce((acc, ticket) => {
      acc[ticket.machine] = (acc[ticket.machine] || 0) + 1;
      return acc;
    }, {});

    const top = Object.entries(machineCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const labels = top.map((entry) =>
      entry[0].replace(/\s+/g, " ").slice(0, 10),
    );
    const values = top.map((entry) => entry[1]);

    drawBars(document.getElementById("machineChart"), labels, values);
  }

  function renderRecent(tickets) {
    const tbody = document.getElementById("recentTicketsBody");

    const filtered = tickets.filter((ticket) => {
      const byStatus =
        state.status === "Todos" || ticket.status === state.status;
      const keyword =
        `${ticket.id} ${ticket.machine} ${ticket.sector} ${ticket.requester}`.toLowerCase();
      const bySearch = !state.search || keyword.includes(state.search);
      return byStatus && bySearch;
    });

    if (!filtered.length) {
      tbody.innerHTML =
        "<tr><td colspan='6' class='empty-row'>Nenhum chamado encontrado para o filtro aplicado.</td></tr>";
      return;
    }

    tbody.innerHTML = filtered
      .slice(0, 12)
      .map(
        (ticket) => `
          <tr>
            <td>#${ticket.id}</td>
            <td>${ticket.machine}</td>
            <td>${ticket.sector}</td>
            <td><span class="pill ${window.TicketMaintUI.priorityClass(ticket.priority)}">${ticket.priority}</span></td>
            <td><span class="pill ${window.TicketMaintUI.statusClass(ticket.status)}">${ticket.status}</span></td>
            <td>${window.TicketMaintUI.formatDateTime(ticket.updatedAt)}</td>
          </tr>
        `,
      )
      .join("");
  }

  function refresh() {
    const tickets = window.TicketMaintStore.getTickets();
    renderKpis(tickets);
    renderRecent(tickets);
  }

  function bindControls() {
    const search = document.getElementById("dashboardSearch");
    const filter = document.getElementById("dashboardStatusFilter");

    search.addEventListener("input", (event) => {
      state.search = event.target.value.trim().toLowerCase();
      refresh();
    });

    filter.addEventListener("change", (event) => {
      state.status = event.target.value;
      refresh();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const session = window.TicketMaintAuth.guardPage();
    if (!session) return;

    window.TicketMaintUI.setupAppShell("dashboard");
    bindControls();
    refresh();

    window.addEventListener("storage", refresh);
    window.addEventListener("tm-data-updated", refresh);
    window.setInterval(refresh, 5000);
  });
})();
