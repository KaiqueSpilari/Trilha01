import os
import sqlite3
from flask import Flask, g, render_template, request, redirect, url_for, flash
from datetime import datetime

BASE_DIR = os.path.dirname(__file__)
DB_PATH = os.path.join(BASE_DIR, 'database.db')
SCHEMA_PATH = os.path.join(BASE_DIR, 'database', 'schema.sql')

app = Flask(__name__)
app.secret_key = 'dev-secret-change-in-prod'


def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DB_PATH)
        db.row_factory = sqlite3.Row
    return db


def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()


app.teardown_appcontext(close_connection)


def init_db():
    if not os.path.exists(DB_PATH):
        with app.app_context():
            db = get_db()
            with open(SCHEMA_PATH, 'r', encoding='utf-8') as f:
                db.executescript(f.read())
            db.commit()
            print('Banco inicializado.')


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/chamados', methods=['POST'])
def criar_chamado():
    numero_maquina = request.form.get('numero_maquina')
    setor = request.form.get('setor')
    gravidade = request.form.get('gravidade')
    descricao = request.form.get('descricao')
    criado_em = datetime.utcnow().isoformat()

    if not numero_maquina or not descricao:
        flash('Preencha número da máquina e descrição.', 'danger')
        return redirect(url_for('index'))

    db = get_db()
    db.execute(
        'INSERT INTO chamados (numero_maquina, setor, gravidade, descricao, status, criado_em, atualizado_em) VALUES (?,?,?,?,?,?,?)',
        (numero_maquina, setor, gravidade, descricao, 'aberto', criado_em, criado_em)
    )
    db.commit()
    flash('Chamado criado com sucesso!', 'success')
    return redirect(url_for('index'))


@app.route('/tecnico')
def tecnico():
    db = get_db()
    setor = request.args.get('setor')
    busca = request.args.get('busca')
    query = 'SELECT * FROM chamados'
    params = []
    conds = []
    if setor:
        conds.append('setor = ?')
        params.append(setor)
    if busca:
        conds.append('numero_maquina LIKE ?')
        params.append(f'%{busca}%')
    if conds:
        query += ' WHERE ' + ' AND '.join(conds)
    query += ' ORDER BY criado_em DESC'
    chamados = db.execute(query, params).fetchall()
    return render_template('tecnico.html', chamados=chamados)


@app.route('/tecnico/iniciar/<int:id>', methods=['POST'])
def iniciar_reparo(id):
    tecnico_id = request.form.get('tecnico_id')
    inicio = datetime.utcnow().isoformat()
    db = get_db()
    db.execute('UPDATE chamados SET status=?, atualizado_em=? WHERE id=?', ('em andamento', inicio, id))
    db.execute('INSERT INTO manutencoes (chamado_id, tecnico_id, inicio) VALUES (?,?,?)', (id, tecnico_id or None, inicio))
    db.commit()
    flash('Reparo iniciado.', 'info')
    return redirect(url_for('tecnico'))


@app.route('/tecnico/finalizar/<int:id>', methods=['POST'])
def finalizar_chamado(id):
    pecas = request.form.get('pecas')
    observacoes = request.form.get('observacoes')
    fim = datetime.utcnow()
    fim_iso = fim.isoformat()
    db = get_db()
    # atualizar chamado
    db.execute('UPDATE chamados SET status=?, atualizado_em=? WHERE id=?', ('finalizado', fim_iso, id))
    # atualizar manutencao
    manut = db.execute('SELECT * FROM manutencoes WHERE chamado_id = ? ORDER BY id DESC LIMIT 1', (id,)).fetchone()
    if manut:
        inicio = manut['inicio']
        try:
            dt_inicio = datetime.fromisoformat(inicio)
            duracao = int((fim - dt_inicio).total_seconds() // 60)
        except Exception:
            duracao = None
        db.execute('UPDATE manutencoes SET fim=?, pecas=?, observacoes=?, duracao_min=? WHERE id=?', (fim_iso, pecas, observacoes, duracao, manut['id']))
    else:
        db.execute('INSERT INTO manutencoes (chamado_id, inicio, fim, pecas, observacoes) VALUES (?,?,?,?,?)', (id, None, fim_iso, pecas, observacoes))
    db.commit()
    flash('Chamado finalizado.', 'success')
    return redirect(url_for('tecnico'))


@app.route('/dashboard')
def dashboard():
    db = get_db()
    total = db.execute('SELECT COUNT(*) as c FROM chamados').fetchone()['c']
    abertos = db.execute("SELECT COUNT(*) as c FROM chamados WHERE status='aberto'").fetchone()['c']
    # máquinas que mais quebram
    machines = db.execute('SELECT numero_maquina, COUNT(*) as c FROM chamados GROUP BY numero_maquina ORDER BY c DESC LIMIT 5').fetchall()
    # tempo médio de reparo
    avg = db.execute('SELECT AVG(duracao_min) as m FROM manutencoes WHERE duracao_min IS NOT NULL').fetchone()['m']
    avg = int(avg) if avg else 0
    # gráfico semanal (contagem por dia dos últimos 7 dias)
    rows = db.execute("SELECT date(criado_em) as dia, COUNT(*) as c FROM chamados GROUP BY date(criado_em) ORDER BY dia DESC LIMIT 7").fetchall()
    weekly = list(rows)[::-1]
    return render_template('dashboard.html', total=total, abertos=abertos, machines=machines, avg=avg, weekly=weekly)


if __name__ == '__main__':
    init_db()
    app.run(debug=True)
