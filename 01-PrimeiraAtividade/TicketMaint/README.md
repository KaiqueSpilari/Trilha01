# TicketMaint — Sistema simples de gerenciamento de chamados

Este projeto é um exemplo didático para gerenciar chamados de manutenção industrial usando Flask e SQLite.

Instruções rápidas (macOS / VS Code):

1. Abra o terminal integrado no VS Code na pasta `01-PrimeiraAtividade/TicketMaint`.
2. Crie e ative um ambiente virtual:

```bash
python3 -m venv venv
source venv/bin/activate
```

3. Instale dependências:

```bash
pip install -r requirements.txt
```

4. Rode a aplicação:

```bash
export FLASK_APP=app.py
export FLASK_ENV=development
flask run
```

5. Abra no navegador: http://127.0.0.1:5000

Este repositório contém uma página inicial para o operador, rotas para o técnico e um dashboard inicial.
