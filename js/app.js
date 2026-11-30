import { initProgress } from "./progress.js";

function startApplication() {
  const result = initProgress();
  if (!result.ok) {
    console.warn("Progression non initialisée :", result.error);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startApplication, { once: true });
} else {
  startApplication();
}
