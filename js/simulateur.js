const simulatorUrl = new URL("../data/simulateur.json", import.meta.url);

const EXPECTED_CHOICE_COUNT = 3;
const REQUIRED_SCENARIO_FIELDS = ["id", "title", "situation", "tension", "critereArbitrage", "questionReflexion", "aRetenir"];
const REQUIRED_CHOICE_FIELDS = ["id", "label", "consequence", "result"];

const state = {
  scenarios: [],
  scenario: null,
  choice: null,
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function safeHttpsUrl(value) {
  if (!hasText(value)) return "";
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function normalizeSource(source) {
  if (!source || typeof source !== "object") return null;
  const organisme = hasText(source.organisme) ? source.organisme.trim() : "";
  const titre = hasText(source.titre) ? source.titre.trim() : "";
  if (!organisme && !titre) return null;
  return { organisme, titre, url: safeHttpsUrl(source.url) };
}

function normalizeMission(mission) {
  if (!mission || typeof mission !== "object") return null;
  const titre = hasText(mission.titre) ? mission.titre.trim() : "";
  if (!titre) return null;
  const id = mission.id === undefined || mission.id === null ? "" : String(mission.id).trim();
  return { id, titre };
}

function validateData(data) {
  const problems = [];
  if (!data || typeof data !== "object") {
    return ["Le fichier de données est vide ou illisible."];
  }
  if (!Array.isArray(data.scenarios) || data.scenarios.length === 0) {
    return ["Aucun scénario n'est disponible."];
  }

  data.scenarios.forEach((scenario, index) => {
    const label = `Scénario ${index + 1}`;
    if (!scenario || typeof scenario !== "object") {
      problems.push(`${label} : structure illisible.`);
      return;
    }
    REQUIRED_SCENARIO_FIELDS.forEach((field) => {
      if (!hasText(scenario[field])) problems.push(`${label} : champ « ${field} » manquant.`);
    });
    if (!Array.isArray(scenario.choices) || scenario.choices.length !== EXPECTED_CHOICE_COUNT) {
      problems.push(`${label} : ${EXPECTED_CHOICE_COUNT} choix sont attendus.`);
      return;
    }
    scenario.choices.forEach((choice, choiceIndex) => {
      const choiceLabel = `${label}, choix ${choiceIndex + 1}`;
      if (!choice || typeof choice !== "object") {
        problems.push(`${choiceLabel} : structure illisible.`);
        return;
      }
      REQUIRED_CHOICE_FIELDS.forEach((field) => {
        if (!hasText(choice[field])) problems.push(`${choiceLabel} : champ « ${field} » manquant.`);
      });
    });
  });

  return problems;
}

function setStatus(message) {
  const status = document.getElementById("simulator-status");
  if (status) status.textContent = message;
}

function getReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scenarioMetaTemplate(scenario) {
  const items = [];
  if (hasText(scenario.niveau)) items.push(["Niveau", scenario.niveau]);
  if (hasText(scenario.duree)) items.push(["Durée", scenario.duree]);
  if (hasText(scenario.pilier)) items.push(["Pilier NIRD", scenario.pilier]);
  const mission = normalizeMission(scenario.mission);
  if (mission) {
    items.push(["Mission", mission.id ? `Mission ${mission.id} · ${mission.titre}` : mission.titre]);
  }
  if (items.length === 0) return "";
  return `
    <ul class="simulator-meta-list" aria-label="Repères du scénario">
      ${items.map(([key, value]) => `
        <li class="simulator-meta">
          <span class="simulator-meta__key">${escapeHtml(key)}</span>
          <span class="simulator-meta__value">${escapeHtml(value)}</span>
        </li>
      `).join("")}
    </ul>
  `;
}

function scenarioButtonTemplate(scenario) {
  const details = [scenario.niveau, scenario.duree, scenario.pilier]
    .filter((value) => hasText(value))
    .map((value) => escapeHtml(value))
    .join(" · ");
  const mission = normalizeMission(scenario.mission);
  const missionText = mission
    ? escapeHtml(mission.id ? `Mission ${mission.id} · ${mission.titre}` : mission.titre)
    : "";

  return `
    <li class="simulator-scenario-item">
      <button type="button" class="simulator-scenario-button" data-scenario-id="${escapeHtml(String(scenario.id))}">
        <span class="simulator-scenario-button__title">${escapeHtml(scenario.title)}</span>
        ${details ? `<span class="simulator-scenario-button__meta">${details}</span>` : ""}
        ${missionText ? `<span class="simulator-scenario-button__mission">${missionText}</span>` : ""}
      </button>
    </li>
  `;
}

function choiceTemplate(choice) {
  return `
    <button type="button" class="simulator-choice" data-choice-id="${escapeHtml(String(choice.id))}">
      <span class="simulator-choice__label">${escapeHtml(choice.label)}</span>
      ${hasText(choice.avantage) ? `
        <span class="simulator-choice__detail">
          <span class="simulator-choice__key">Avantage</span>
          <span class="simulator-choice__text">${escapeHtml(choice.avantage)}</span>
        </span>
      ` : ""}
      ${hasText(choice.limite) ? `
        <span class="simulator-choice__detail">
          <span class="simulator-choice__key">Limite</span>
          <span class="simulator-choice__text">${escapeHtml(choice.limite)}</span>
        </span>
      ` : ""}
    </button>
  `;
}

function blockTemplate(title, text, modifier = "") {
  if (!hasText(text)) return "";
  return `
    <div class="simulator-block${modifier ? ` ${modifier}` : ""}">
      <h3 class="simulator-block__title">${escapeHtml(title)}</h3>
      <p class="simulator-block__text">${escapeHtml(text)}</p>
    </div>
  `;
}

function sourceTemplate(source) {
  const organisme = source.organisme
    ? `<span class="simulator-source__org">${escapeHtml(source.organisme)}</span>`
    : "";
  const titre = source.titre ? escapeHtml(source.titre) : "";
  const content = source.url
    ? `<a class="simulator-source__link" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${titre}<span class="simulator-visually-hidden"> (ouvre un nouvel onglet)</span></a>`
    : `<span class="simulator-source__title">${titre}</span>`;
  return `<li class="simulator-source">${organisme}${content}</li>`;
}

function renderError(message) {
  const container = document.getElementById("simulator-scenarios");
  const detail = document.getElementById("simulator-detail");
  if (detail) detail.innerHTML = "";
  state.scenario = null;
  state.choice = null;
  if (!container) return;
  container.innerHTML = `
    <div class="glass-card simulator-error" role="alert">
      <span class="section-eyebrow">Simulateur</span>
      <h2 class="section-heading--sm" tabindex="-1" data-focus>Le simulateur ne peut pas s'afficher</h2>
      <p class="section-text">${escapeHtml(message)}</p>
      <p class="section-text">Les autres pages du Village restent disponibles.</p>
    </div>
  `;
  const heading = container.querySelector("[data-focus]");
  if (heading) heading.focus({ preventScroll: true });
}

function renderScenarios() {
  const container = document.getElementById("simulator-scenarios");
  if (!container) return;

  container.innerHTML = `
    <div class="glass-card">
      <span class="section-eyebrow">Scénarios</span>
      <h2 class="section-heading">Choisissez un scénario</h2>
      <ul class="simulator-scenario-list">
        ${state.scenarios.map(scenarioButtonTemplate).join("")}
      </ul>
    </div>
  `;
}

function renderScenarioView() {
  const container = document.getElementById("simulator-detail");
  const scenario = state.scenario;
  if (!container || !scenario) return;

  container.innerHTML = `
    <article class="glass-card simulator-detail-card" aria-labelledby="simulator-scenario-title">
      <span class="section-eyebrow">Scénario</span>
      <h2 class="section-heading--sm" id="simulator-scenario-title" tabindex="-1" data-focus>${escapeHtml(scenario.title)}</h2>
      ${scenarioMetaTemplate(scenario)}
      <p class="section-text">${escapeHtml(scenario.situation)}</p>
      ${hasText(scenario.tension) ? `
        <div class="simulator-tension">
          <span class="simulator-tension__label">La tension à résoudre</span>
          <p>${escapeHtml(scenario.tension)}</p>
        </div>
      ` : ""}
      <h3 class="simulator-block__title" id="simulator-choices-title">Que décidez-vous ?</h3>
      <div class="simulator-choices" role="group" aria-labelledby="simulator-choices-title">
        ${scenario.choices.map(choiceTemplate).join("")}
      </div>
      <div class="simulator-actions">
        <button type="button" class="btn btn-secondary" data-action="back">Retour aux scénarios</button>
      </div>
    </article>
  `;
}

function renderResultView() {
  const container = document.getElementById("simulator-detail");
  const scenario = state.scenario;
  const choice = state.choice;
  if (!container || !scenario || !choice) return;

  const choiceSource = normalizeSource(choice.source);
  const scenarioSources = (Array.isArray(scenario.sources) ? scenario.sources : [])
    .map(normalizeSource)
    .filter(Boolean);
  const otherSources = choiceSource && choiceSource.url
    ? scenarioSources.filter((source) => source.url !== choiceSource.url)
    : scenarioSources;

  container.innerHTML = `
    <article class="glass-card simulator-detail-card" aria-labelledby="simulator-result-title">
      <span class="section-eyebrow">Résultat</span>
      <h2 class="section-heading--sm" id="simulator-result-title" tabindex="-1" data-focus>${escapeHtml(scenario.title)}</h2>
      <p class="simulator-selected">
        <span class="simulator-selected__label">Votre choix</span>
        <span class="simulator-selected__value">${escapeHtml(choice.label)}</span>
      </p>
      ${blockTemplate("Ce qui se passe", choice.consequence)}
      ${blockTemplate("Quand ce choix est pertinent", choice.result)}
      ${blockTemplate("Critère d'arbitrage", scenario.critereArbitrage)}
      ${blockTemplate("Question pour réfléchir", scenario.questionReflexion)}
      ${blockTemplate("À retenir", scenario.aRetenir, "simulator-block--keep")}
      ${otherSources.length > 0 || choiceSource ? `
        <section class="simulator-sources" aria-labelledby="simulator-sources-title">
          <h3 class="simulator-block__title" id="simulator-sources-title">Sources</h3>
          ${otherSources.length > 0 ? `
            <div class="simulator-sources__group">
              <h4 class="simulator-sources__heading">Sources du scénario</h4>
              <ul class="simulator-sources__list">
                ${otherSources.map(sourceTemplate).join("")}
              </ul>
            </div>
          ` : ""}
          ${choiceSource ? `
            <div class="simulator-sources__group">
              <h4 class="simulator-sources__heading">Source de ce choix</h4>
              <ul class="simulator-sources__list">
                ${sourceTemplate(choiceSource)}
              </ul>
            </div>
          ` : ""}
        </section>
      ` : ""}
      <div class="simulator-actions">
        <button type="button" class="btn btn-primary" data-action="restart">Recommencer</button>
        <button type="button" class="btn btn-secondary" data-action="back">Retour aux scénarios</button>
      </div>
    </article>
  `;
}

function focusDetailHeading() {
  const container = document.getElementById("simulator-detail");
  if (!container) return;
  const heading = container.querySelector("[data-focus]");
  if (heading) heading.focus({ preventScroll: true });
}

function revealDetail() {
  const container = document.getElementById("simulator-detail");
  if (!container) return;
  const rect = container.getBoundingClientRect();
  if (rect.top >= 0 && rect.top < window.innerHeight * 0.6) return;
  container.scrollIntoView({ behavior: getReducedMotion() ? "auto" : "smooth", block: "start" });
}

function selectScenario(scenario) {
  state.scenario = scenario;
  state.choice = null;
  renderScenarioView();
  focusDetailHeading();
  revealDetail();
  setStatus(`Scénario « ${scenario.title} » affiché. ${EXPECTED_CHOICE_COUNT} choix sont proposés.`);
}

function selectChoice(choice) {
  const scenario = state.scenario;
  if (!scenario) return;
  state.choice = choice;
  renderResultView();
  focusDetailHeading();
  revealDetail();
  setStatus(`Scénario « ${scenario.title} » : choix « ${choice.label} » sélectionné. Le résultat est affiché ci-dessous.`);
}

function backToScenarios() {
  const previousId = state.scenario ? String(state.scenario.id) : "";
  state.scenario = null;
  state.choice = null;
  const detail = document.getElementById("simulator-detail");
  if (detail) detail.innerHTML = "";

  const previousButton = previousId
    ? Array.from(document.querySelectorAll("#simulator-scenarios [data-scenario-id]"))
        .find((button) => button.dataset.scenarioId === previousId)
    : null;
  if (previousButton) {
    previousButton.focus({ preventScroll: true });
  } else {
    const firstButton = document.querySelector("#simulator-scenarios [data-scenario-id]");
    if (firstButton) firstButton.focus({ preventScroll: true });
  }
  setStatus("Retour à la liste des scénarios.");
}

function restartScenario() {
  if (!state.scenario) return;
  state.choice = null;
  renderScenarioView();
  focusDetailHeading();
  revealDetail();
  setStatus("Choix réinitialisé. Sélectionnez à nouveau l'une des options.");
}

function handleScenarioClick(event) {
  const button = event.target.closest("[data-scenario-id]");
  if (!button) return;
  const scenario = state.scenarios.find((item) => String(item.id) === button.dataset.scenarioId);
  if (!scenario) return;
  if (state.scenario && String(state.scenario.id) === String(scenario.id) && !state.choice) return;
  selectScenario(scenario);
}

function handleDetailClick(event) {
  const choiceButton = event.target.closest("[data-choice-id]");
  if (choiceButton) {
    if (!state.scenario || state.choice) return;
    const choice = state.scenario.choices.find((item) => String(item.id) === choiceButton.dataset.choiceId);
    if (!choice) return;
    selectChoice(choice);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  if (actionButton.dataset.action === "back") backToScenarios();
  if (actionButton.dataset.action === "restart") restartScenario();
}

function bindEvents() {
  const scenariosContainer = document.getElementById("simulator-scenarios");
  const detailContainer = document.getElementById("simulator-detail");
  if (scenariosContainer) scenariosContainer.addEventListener("click", handleScenarioClick);
  if (detailContainer) detailContainer.addEventListener("click", handleDetailClick);
}

async function initSimulatorPage() {
  bindEvents();

  try {
    const response = await fetch(simulatorUrl);
    if (!response.ok) throw new Error(`Statut HTTP ${response.status}`);
    const data = await response.json();
    const problems = validateData(data);
    if (problems.length > 0) {
      renderError("Les données du simulateur sont incomplètes ou mal formées : l'affichage a été interrompu pour éviter une lecture erronée.");
      return;
    }
    state.scenarios = data.scenarios;
    renderScenarios();
  } catch {
    renderError("Le simulateur n'a pas pu charger ses données. Vérifiez votre connexion, puis rechargez la page.");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSimulatorPage, { once: true });
} else {
  initSimulatorPage();
}
