import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { AuthProvider } from "@descope/react-sdk";

const descopeProjectId = import.meta.env.VITE_DESCOPE_PROJECT_ID;
if (!descopeProjectId) {
  throw new Error(
    "Missing VITE_DESCOPE_PROJECT_ID. Create react-client/.env.local with VITE_DESCOPE_PROJECT_ID=__ProjectID__"
  );
}

// Optional: if your Descope project uses a custom domain, set VITE_DESCOPE_BASE_URL
// (e.g. https://auth.company.com) to route the frontend SDK to that domain.
// See: https://docs.descope.com/getting-started/react/python
const descopeBaseUrl = import.meta.env.VITE_DESCOPE_BASE_URL;

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error('Missing root element: expected <div id="root"></div>');
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <AuthProvider
      projectId={descopeProjectId}
      {...(descopeBaseUrl ? { baseUrl: descopeBaseUrl } : {})}
    >
      <App />
    </AuthProvider>
  </React.StrictMode>
);


