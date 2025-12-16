# react-python-sample-app

This repo is a **React (Vite) + Python (Flask)** sample that demonstrates Descope authentication end-to-end, following the Descope guide: [React & Python Quickstart](https://docs.descope.com/getting-started/react/python).

It is intended as a **reference for external users**: clone, configure a few environment variables, run the client + server, and verify that a signed-in user can call a protected API.

## Python venv setup (local)

From the repo root:

cd server
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

Windows (PowerShell):

cd server
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

## Start Server
cd server

### Configure Descope (required)

Create `server/.env` (or export environment variables) and set your **Descope Project ID**:

- Copy the sample file: `server/env.samples` → `server/.env`
- Replace `__ProjectID__` with your project id from the Descope console.

Optional:

- `DESCOPE_BASE_URL`: only needed if your Descope project uses a custom domain/region.

python app.py

## Start client

cd react-client

### Configure Descope (required)

Create `react-client/.env.local` (or export environment variables):

- Copy the sample file: `react-client/env.samples` → `react-client/.env.local`
- Set:
  - `VITE_DESCOPE_PROJECT_ID` (required)
  - `VITE_DESCOPE_FLOW_ID` (optional, defaults to `sign-up-or-in`)
  - `VITE_DESCOPE_BASE_URL` (optional; set when using a custom Descope domain like `https://auth.company.com`)

Install and run:

npm install
npm run dev

Open `http://localhost:3000`.

## How this sample works (high level)

- **Frontend**: wraps the app with Descope React SDK `AuthProvider` and renders a `<Descope />` component for the configured `flowId` (per the quickstart: [React & Python Quickstart](https://docs.descope.com/getting-started/react/python)).
- **Calling the backend**: once signed in, the UI calls `GET /protected` and sends the session token as an **Authorization bearer token**.
- **Backend**: reads the bearer token and validates it using the Descope Python SDK (`validate_session`). If valid, the request succeeds; otherwise the API returns 401.

## Troubleshooting

- **Frontend crashes on startup** with “Missing VITE_DESCOPE_PROJECT_ID”: create `react-client/.env.local` and set `VITE_DESCOPE_PROJECT_ID`.
- **`GET /protected` returns 500** with “server misconfigured”: create `server/.env` and set `DESCOPE_PROJECT_ID`.
- **`GET /protected` returns 401 not allowed**:
  - project id mismatch between frontend and backend
  - expired session token
  - wrong `DESCOPE_BASE_URL` / `VITE_DESCOPE_BASE_URL` for a custom domain setup