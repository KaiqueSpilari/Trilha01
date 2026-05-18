"""Script simples para popular dados iniciais no banco TicketMaint.

Uso:
  python3 scripts/seed.py
"""
import sqlite3
import os

BASE = os.path.dirname(os.path.dirname(__file__))
DB = os.path.join(BASE, 'database.db')

def seed():
    if not os.path.exists(DB):
        print('Banco não encontrado. Rode a inicialização primeiro (python3 app.py ou init_db).')
        return
    conn = sqlite3.connect(DB)
    cur = conn.cursor()
    # inserir técnicos exemplo
    cur.execute("INSERT INTO tecnicos (nome) VALUES (?)", ('João Silva',))
    cur.execute("INSERT INTO tecnicos (nome) VALUES (?)", ('Maria Costa',))
    # inserir máquinas exemplo
    cur.execute("INSERT INTO maquinas (numero, setor) VALUES (?,?)", ('M-101','Montagem'))
    cur.execute("INSERT INTO maquinas (numero, setor) VALUES (?,?)", ('M-102','Usinagem'))
    # inserir chamados exemplo
    cur.execute("INSERT INTO chamados (numero_maquina,setor,gravidade,descricao,criado_em,atualizado_em) VALUES (?,?,?,?,datetime('now'),datetime('now'))",
                ('M-101','Montagem','alta','Falha no eixo principal'))
    cur.execute("INSERT INTO chamados (numero_maquina,setor,gravidade,descricao,criado_em,atualizado_em) VALUES (?,?,?,?,datetime('now','-1 day'),datetime('now','-1 day'))",
                ('M-102','Usinagem','media','Vibração excessiva'))
    conn.commit()
    conn.close()
    print('Seed concluído.')

if __name__ == '__main__':
    seed()
