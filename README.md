# Mr.Doc (This is an Assignment/Practice project only)

Mr.Doc is a healthcare practice workspace with a React frontend and a Django REST API. It helps an authenticated account manage its patients, browse the shared doctor directory, and connect doctors with patients.

## Requirements

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

## Backend

```bash
cd Backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Update `Backend/.env` with a unique, long `SECRET_KEY` and the credentials for a PostgreSQL database you have created. For example, generate a key with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. The application does not create PostgreSQL databases automatically. Keep `DEBUG=False` outside local development; set `SECURE_SSL_REDIRECT=True` when serving behind HTTPS.

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API is available at `http://127.0.0.1:8000/api/`. Django admin is at `http://127.0.0.1:8000/admin/`.

### API overview

All paths are prefixed with `/api`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register/` | Public | Create an account with `name`, `email`, and `password` |
| POST | `/auth/login/` | Public | Return `access`, `refresh`, and user details |
| POST | `/auth/refresh/` | Public | Refresh an access token |
| GET, POST | `/patients/` | JWT | List the signed-in user's patients or create one |
| GET, PUT, PATCH, DELETE | `/patients/<id>/` | JWT | Read, update, or remove an owned patient |
| GET, POST | `/doctors/` | JWT | List the shared doctor directory or add a doctor |
| GET, PUT, PATCH, DELETE | `/doctors/<id>/` | JWT | Read a doctor; only its creator may update or delete it |
| GET, POST | `/mappings/` | JWT | List the signed-in user's connections or assign a doctor |
| GET, DELETE | `/mappings/<id>/` | JWT | GET treats `<id>` as an owned patient ID and lists its doctor connections; DELETE treats `<id>` as a mapping ID and removes that owned connection |

Pass tokens as `Authorization: Bearer <access>`. Patient records and care mappings are scoped to their owner. Duplicate patient-doctor assignments are rejected.

Registration and login are rate limited to 5 requests per hour and 10 requests per minute, respectively. Django REST Framework's default local-memory cache makes these limits process-local; use a shared cache backend when deploying multiple application workers. List responses are paginated in batches of 100; the frontend follows all pages so its counts, search, and records are complete.

### Backend tests

The focused API test suite can run with an in-memory SQLite database:

```bash
python manage.py test healthcare --settings=config.test_settings
```

The application itself is configured to use PostgreSQL. For a PostgreSQL-backed test run, omit `--settings=config.test_settings` and provide a database user with permission to create a test database.

## Frontend

```bash
cd Frontend
cp .env.example .env
npm install
npm run dev
```

The Vite development server runs at `http://localhost:5173`. Set `VITE_API_URL` in `Frontend/.env` if the API is hosted elsewhere. To produce the production bundle, run `npm run build`.

The frontend includes sign-in and registration, patient and doctor CRUD, care-team assignment and removal, search, responsive layouts, and token refresh. Access and refresh tokens are stored in browser local storage; deploy behind HTTPS and protect against cross-site scripting as with any token-based client.
