import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { fetchHealth } from "./lib/api";
import { setDemoMode, clearFixturesForProduction } from "./flows/data";
import "./tokens.css";

// Default is production (no sample data ever flashes). Only an explicit
// "demo" response from the worker enables local fixture mode.
fetchHealth()
  .then((h) => { setDemoMode(h.mode === "demo"); clearFixturesForProduction(); })
  .catch(() => { setDemoMode(false); clearFixturesForProduction(); })
  .finally(() => {
    createRoot(document.getElementById("root")!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
