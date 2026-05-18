(function () {
  const STORAGE_KEYS = {
    tickets: "tm_tickets",
    schedule: "tm_schedule",
    session: "tm_session",
  };

  const TECHNICIANS = [
    "Ana Paula",
    "Carlos Mendes",
    "Diego Souza",
    "Fernanda Lima",
    "Rafael Costa",
  ];

  function parseJSON(value, fallback) {
    try {
      return JSON.parse(value) ?? fallback;
    } catch (error) {
      return fallback;
    }
  }

  function getArray(key) {
    return parseJSON(localStorage.getItem(key), []);
  }

  function setArray(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function notifyUpdate() {
    window.dispatchEvent(new CustomEvent("tm-data-updated"));
  }

  function nextTicketId(tickets) {
    if (!tickets.length) return 1001;
    return Math.max(...tickets.map((ticket) => ticket.id)) + 1;
  }

  function seedData() {
    const hasTickets = !!localStorage.getItem(STORAGE_KEYS.tickets);
    const hasSchedule = !!localStorage.getItem(STORAGE_KEYS.schedule);

    if (!hasTickets) {
      const now = Date.now();
      const starterTickets = [
        {
          id: 1001,
          machine: "Prensa P-120",
          sector: "Estampagem",
          priority: "Alta",
          description: "Ruido anormal e queda de pressao hidraulica.",
          requester: "Lucas Operador",
          technician: "Carlos Mendes",
          status: "Em andamento",
          downtimeMin: 35,
          createdAt: now - 1000 * 60 * 220,
          updatedAt: now - 1000 * 60 * 45,
        },
        {
          id: 1002,
          machine: "Torno CNC T-88",
          sector: "Usinagem",
          priority: "Media",
          description: "Oscilacao no eixo X durante acabamento fino.",
          requester: "Marina Silva",
          technician: "",
          status: "Aberto",
          downtimeMin: 0,
          createdAt: now - 1000 * 60 * 130,
          updatedAt: now - 1000 * 60 * 130,
        },
        {
          id: 1003,
          machine: "Forno F-14",
          sector: "Tratamento Termico",
          priority: "Critica",
          description: "Temperatura acima da faixa segura por 6 min.",
          requester: "Joao Nogueira",
          technician: "Ana Paula",
          status: "Concluido",
          downtimeMin: 48,
          createdAt: now - 1000 * 60 * 480,
          updatedAt: now - 1000 * 60 * 180,
        },
      ];
      setArray(STORAGE_KEYS.tickets, starterTickets);
    }

    if (!hasSchedule) {
      const today = new Date();
      const day = 24 * 60 * 60 * 1000;
      const starterSchedule = [
        {
          id: 1,
          machine: "Prensa P-120",
          maintenanceType: "Preventiva",
          technician: "Diego Souza",
          date: new Date(today.getTime() + day).toISOString().slice(0, 10),
          durationHours: 2,
          notes: "Verificar vedacao e nivel de oleo.",
          status: "Planejada",
        },
        {
          id: 2,
          machine: "Torno CNC T-88",
          maintenanceType: "Preditiva",
          technician: "Fernanda Lima",
          date: new Date(today.getTime() + day * 3).toISOString().slice(0, 10),
          durationHours: 3,
          notes: "Analisar vibracao e alinhamento do eixo.",
          status: "Planejada",
        },
      ];
      setArray(STORAGE_KEYS.schedule, starterSchedule);
    }
  }

  function getTickets() {
    return getArray(STORAGE_KEYS.tickets).sort(
      (a, b) => b.createdAt - a.createdAt,
    );
  }

  function addTicket(payload) {
    const tickets = getArray(STORAGE_KEYS.tickets);
    const now = Date.now();
    const ticket = {
      id: nextTicketId(tickets),
      machine: payload.machine,
      sector: payload.sector,
      priority: payload.priority,
      description: payload.description,
      requester: payload.requester,
      technician: payload.technician || "",
      status: payload.status || "Aberto",
      downtimeMin: Number(payload.downtimeMin || 0),
      createdAt: now,
      updatedAt: now,
    };
    tickets.push(ticket);
    setArray(STORAGE_KEYS.tickets, tickets);
    notifyUpdate();
    return ticket;
  }

  function updateTicket(id, updates) {
    const tickets = getArray(STORAGE_KEYS.tickets);
    const index = tickets.findIndex((ticket) => ticket.id === Number(id));
    if (index === -1) return null;

    tickets[index] = {
      ...tickets[index],
      ...updates,
      updatedAt: Date.now(),
    };

    setArray(STORAGE_KEYS.tickets, tickets);
    notifyUpdate();
    return tickets[index];
  }

  function getSchedule() {
    return getArray(STORAGE_KEYS.schedule).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }

  function addSchedule(payload) {
    const schedule = getArray(STORAGE_KEYS.schedule);
    const id = schedule.length
      ? Math.max(...schedule.map((item) => item.id)) + 1
      : 1;
    const entry = {
      id,
      machine: payload.machine,
      maintenanceType: payload.maintenanceType,
      technician: payload.technician,
      date: payload.date,
      durationHours: Number(payload.durationHours),
      notes: payload.notes,
      status: payload.status || "Planejada",
    };

    schedule.push(entry);
    setArray(STORAGE_KEYS.schedule, schedule);
    notifyUpdate();
    return entry;
  }

  function updateSchedule(id, updates) {
    const schedule = getArray(STORAGE_KEYS.schedule);
    const index = schedule.findIndex((item) => item.id === Number(id));
    if (index === -1) return null;

    schedule[index] = {
      ...schedule[index],
      ...updates,
    };

    setArray(STORAGE_KEYS.schedule, schedule);
    notifyUpdate();
    return schedule[index];
  }

  function removeSchedule(id) {
    const schedule = getArray(STORAGE_KEYS.schedule);
    const filtered = schedule.filter((item) => item.id !== Number(id));
    setArray(STORAGE_KEYS.schedule, filtered);
    notifyUpdate();
  }

  function setSession(user) {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user));
  }

  function getSession() {
    return parseJSON(localStorage.getItem(STORAGE_KEYS.session), null);
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.session);
  }

  seedData();

  window.TicketMaintStore = {
    TECHNICIANS,
    getTickets,
    addTicket,
    updateTicket,
    getSchedule,
    addSchedule,
    updateSchedule,
    removeSchedule,
    setSession,
    getSession,
    clearSession,
  };
})();
