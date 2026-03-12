# Backend (FastAPI + MongoDB)

This backend is built with **FastAPI**, **MongoDB**, and **Motor**.

## Run (development)

1. Create a virtual environment:

```bash
python -m venv .venv
```

2. Activate it:

- Windows (PowerShell): `.
venv\Scripts\Activate.ps1`
- macOS/Linux: `source .venv/bin/activate`

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a `.env` file from `.env.example` and update values.

5. Start the server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API

- `POST /api/auth/signup` - create user
- `POST /api/auth/login` - login and get access token
- `GET /api/boards` - list boards (requires auth)

