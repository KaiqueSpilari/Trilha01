-- Schema para TicketMaint

CREATE TABLE IF NOT EXISTS maquinas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero TEXT NOT NULL,
    setor TEXT
);

CREATE TABLE IF NOT EXISTS tecnicos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chamados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_maquina TEXT NOT NULL,
    setor TEXT,
    gravidade TEXT,
    descricao TEXT,
    status TEXT DEFAULT 'aberto',
    criado_em TEXT,
    atualizado_em TEXT
);

CREATE TABLE IF NOT EXISTS manutencoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chamado_id INTEGER NOT NULL,
    tecnico_id INTEGER,
    inicio TEXT,
    fim TEXT,
    pecas TEXT,
    observacoes TEXT,
    duracao_min INTEGER,
    FOREIGN KEY(chamado_id) REFERENCES chamados(id),
    FOREIGN KEY(tecnico_id) REFERENCES tecnicos(id)
);
