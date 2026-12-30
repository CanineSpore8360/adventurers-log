import React from "react";
import ReactDOM from "react-dom/client";

import { RouterProvider } from "react-router-dom";

import { router } from "./app/router";

import { initializeDatabase } from "./data/database";

import "./styles/style.css";

async function startApplication() {
  await initializeDatabase();

  // Ask the browser to protect this device's local database from automatic eviction.
  // This is a best-effort request: the browser remains in control of the decision.
  if ("storage" in navigator && "persist" in navigator.storage) {
    try {
      await navigator.storage.persist();
    } catch {
      // The application remains usable if persistent storage is unavailable.
    }
  }

  ReactDOM.createRoot(
    document.getElementById("root")!
  ).render(
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>
  );
}

void startApplication();