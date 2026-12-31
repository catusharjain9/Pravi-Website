import "./brand-tokens.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css";
import "./pravi-redesign.css";
import "./pravi-pages.css";
import "./pravi-site-system.css";
import "./pravi-inner-pages.css";
import "./pravi-service-pages.css";
import "./pravi-reference-system.css";
import "./pravi-foundation.css";
import "./pravi-home.css";
import "../assets/css/pravi-chrome.css";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={basePath || undefined}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
