import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/jetbrains-mono/wght-italic.css";
import App from "./App";
import "./index.css";

// liga as classes de movimento antes da primeira pintura
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("movimento");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
