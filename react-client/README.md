# React Client (Vite)

This React app is built with [Vite](https://vitejs.dev/).

## Configuration

Set your Descope configuration via Vite environment variables (see the Descope quickstart: [React & Python Quickstart](https://docs.descope.com/getting-started/react/python)):

Create `react-client/.env.local`:

- Copy: `react-client/env.samples` → `react-client/.env.local`
- Update:
  - `VITE_DESCOPE_PROJECT_ID` (required)
  - `VITE_DESCOPE_FLOW_ID` (optional, defaults to `sign-up-or-in`)
  - `VITE_DESCOPE_BASE_URL` (optional; set if your Descope project uses a custom domain like `https://auth.company.com`)

Sample file: `react-client/env.samples`

## Available Scripts

In the project directory, you can run:

### `npm run dev`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any runtime errors in the console.

### `npm test`

Runs the unit tests once (Vitest).

### `npm run build`

Builds the app for production to the `dist` folder.

Your app is ready to be deployed!

### `npm run preview`

Locally preview the production build.
