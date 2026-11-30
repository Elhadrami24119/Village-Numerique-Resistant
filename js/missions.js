import {
  initProgress,
  getProgress,
  completeStep,
  isStepCompleted,
  isMissionCompleted,
  getTotalXp,
  getCompletedMissionsCount,
  getProgressPercentage,
} from "./progress.js";

const missionsUrl = new URL("../data/missions.json", import.meta.url);

let missionsData = [];

async function loadMissions() {
  const response = await fetch(missionsUrl);
  if (!response.ok) {
    throw new Error(`Chargement des missions impossible (${response.status}).`);
  }
  const data = await response.json();
  missionsData = Array.isArray(data.missions) ? data.missions : [];
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderSummary() {
  const progress = getProgress();
  const totalXp = progress ? getTotalXp(progress) : 0;
  const completedMissions = progress ? getCompletedMissionsCount(progress) : 0;
  const percentage = progress ? getProgressPercentage(progress) : 0;

  const summary = document.getElementById("missions-summary");
  if (!summary) return;

  summary.innerHTML = `
    <div class="glass-card mission-summary-card">
      <span class="section-eyebrow">Progression</span>
      <h2 class="section-heading">Votre aventure</h2>
      <p class="section-text">Missions terminées : ${completedMissions} / ${missionsData.length}</p>
      <p class="section-text">XP actuels : ${totalXp}</p>
      <div class="mission-progress-bar" aria-label="Progression globale ${percentage}%">
        <span style="width: ${percentage}%"></span>
      </div>
      <p class="section-text">${percentage}% de la progression totale</p>
    </div>
  `;
}

function renderMissions() {
  const container = document.getElementById("missions-list");
  if (!container) return;

  const progress = getProgress();

  container.innerHTML = missionsData.map((mission) => {
    const missionId = String(mission.id);
    const completedSteps = progress && progress.missions[missionId]
      ? progress.missions[missionId].completedSteps
      : [];
    const completedCount = completedSteps.length;
    const missionCompleted = progress ? isMissionCompleted(missionId, progress) : false;
    const percentage = Math.round((completedCount / mission.steps.length) * 100);

    const stepsHtml = mission.steps.map((step) => {
      const stepId = String(step.id);
      const done = completedSteps.includes(stepId);
      return `
        <li class="mission-step ${done ? "is-done" : ""}">
          <div class="mission-step__content">
            <span class="mission-step__title">${escapeHtml(step.title)}</span>
            <span class="mission-step__description">${escapeHtml(step.description)}</span>
          </div>
          <button
            type="button"
            class="btn ${done ? "btn-secondary" : "btn-primary"} mission-step__button"
            data-mission-id="${escapeHtml(missionId)}"
            data-step-id="${escapeHtml(stepId)}"
            ${done ? "disabled aria-disabled=\"true\"" : ""}
          >
            ${done ? "Terminée" : "Marquer terminée"}
          </button>
        </li>
      `;
    }).join("");

    return `
      <article class="glass-card mission-detail-card">
        <div class="mission-detail-card__header">
          <span class="badge badge-accent">Mission ${escapeHtml(missionId)}</span>
          <span class="mission-detail-card__difficulty">${escapeHtml(mission.difficulty)}</span>
        </div>
        <h2 class="section-heading--sm">${escapeHtml(mission.title)}</h2>
        <p class="section-text">${escapeHtml(mission.description)}</p>
        <p class="section-text">Récompense : ${mission.xp} XP</p>
        <p class="section-text">Progression : ${completedCount} / ${mission.steps.length} étapes</p>
        <div class="mission-progress-bar" aria-label="Progression de la mission ${percentage}%">
          <span style="width: ${percentage}%"></span>
        </div>
        ${missionCompleted ? '<p class="section-text mission-complete">Mission terminée. Récompense attribuée.</p>' : ""}
        <ul class="mission-steps">
          ${stepsHtml}
        </ul>
      </article>
    `;
  }).join("");

  container.querySelectorAll(".mission-step__button").forEach((button) => {
    button.addEventListener("click", async () => {
      const missionId = button.dataset.missionId;
      const stepId = button.dataset.stepId;
      const result = completeStep(missionId, stepId);
      if (!result.ok) {
        console.warn("Progression non enregistrée :", result.error);
      }
      renderSummary();
      renderMissions();
    });
  });
}

async function initMissionsPage() {
  initProgress();
  await loadMissions();
  renderSummary();
  renderMissions();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMissionsPage, { once: true });
} else {
  initMissionsPage();
}
