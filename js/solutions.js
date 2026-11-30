/**
 * Page Solutions — chargement, filtrage et affichage des fiches.
 *
 * Contrat de montage (à fournir en B3.2, aucun élément n'existe encore) :
 *   #solutions-list    (obligatoire, <div>)  conteneur des cartes
 *   #solutions-detail  (obligatoire, <div>)  panneau de détail
 *   #solutions-status  (recommandé)          role="status" aria-live="polite"
 *   #solutions-search  (optionnel)           <input type="search">
 *   #solutions-filters (optionnel)           boutons de catégorie générés ici
 *   #solutions-costs   (optionnel)           boutons de coût générés ici
 *   #solutions-reset   (optionnel)           <button type="button">
 *   #solutions-count   (optionnel)           compteur de résultats
 *
 * En l'absence de #solutions-list, le module ne modifie pas le DOM et
 * signale le contrat manquant dans la console : la page reste telle quelle.
 */

const dataUrl = new URL("../data/solutions.json", import.meta.url);

export const MOUNT_IDS = Object.freeze({
  list: "solutions-list",
  detail: "solutions-detail",
  status: "solutions-status",
  search: "solutions-search",
  filters: "solutions-filters",
  costs: "solutions-costs",
  reset: "solutions-reset",
  count: "solutions-count",
});

const COST_ORDER = ["gratuit", "freemium", "payant", "gratuit_avec_frais"];
const COST_VALUES = new Set(COST_ORDER);

const COST_LABELS = Object.freeze({
  gratuit: "Gratuit",
  freemium: "Freemium",
  payant: "Payant",
  gratuit_avec_frais: "Gratuit, avec frais",
});

const NATURE_LABELS = Object.freeze({
  logiciel: "Logiciel",
  service: "Service",
  organisme: "Organisme",
  referentiel: "Référentiel",
  guide: "Guide",
});

const STATUS_INFO = Object.freeze({
  "vérifié": { label: "Vérifié", modifier: "is-verified" },
  partiel: { label: "Partiellement vérifié", modifier: "is-partial" },
  "à vérifier": { label: "À vérifier", modifier: "is-unverified" },
});

const REQUIRED_SOLUTION_FIELDS = [
  "id",
  "title",
  "category",
  "nature",
  "editor",
  "summary",
  "purpose",
  "audience",
  "advantages",
  "limitations",
  "difficulty",
  "cost",
  "costDetails",
  "license",
  "licenseNote",
  "platforms",
  "officialUrl",
  "advice",
  "privacyNote",
  "sources",
  "lastVerified",
  "verificationStatus",
];

const state = {
  categories: [],
  solutions: [],
  categoryTitles: new Map(),
  query: "",
  category: "all",
  cost: "all",
  openId: null,
  totals: { visible: 0, total: 0 },
};

/* ------------------------------------------------------------------ */
/* Utilitaires purs (exportés pour les tests)                          */
/* ------------------------------------------------------------------ */

export function normalizeText(value) {
  return String(value === undefined || value === null ? "" : value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(query) {
  const normalized = normalizeText(query);
  return normalized.length === 0 ? [] : normalized.split(" ").filter(Boolean);
}

export function safeHttpsUrl(value) {
  if (typeof value !== "string" || value.trim().length === 0) return "";
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}

export function formatDateFr(isoDate) {
  if (typeof isoDate !== "string") return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "";
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return `${day}/${month}/${year}`;
  }
}

export function costLabel(value) {
  return COST_LABELS[value] || String(value || "");
}

export function natureLabel(value) {
  return NATURE_LABELS[value] || String(value || "");
}

export function statusInfo(value) {
  return STATUS_INFO[value] || { label: "Statut inconnu", modifier: "is-unverified" };
}

function asText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function asTextArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map(asText).filter((item) => item.length > 0);
}

/**
 * Validation minimale : structure, champs indispensables, catégories connues,
 * identifiants uniques. Ne corrige rien et ne fabrique aucune donnée.
 */
export function validateData(payload) {
  const errors = [];

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, errors: ["Le fichier de données n'est pas un objet JSON."] };
  }

  const categories = Array.isArray(payload.categories) ? payload.categories : [];
  const solutions = Array.isArray(payload.solutions) ? payload.solutions : [];

  if (categories.length === 0) errors.push("Aucune catégorie n'est disponible.");
  if (solutions.length === 0) errors.push("Aucune solution n'est disponible.");

  const categoryIds = new Set();
  categories.forEach((category, index) => {
    const label = `Catégorie ${index + 1}`;
    if (!category || typeof category !== "object" || Array.isArray(category)) {
      errors.push(`${label} : structure illisible.`);
      return;
    }
    ["id", "title", "description"].forEach((field) => {
      if (!asText(category[field])) errors.push(`${label} : champ « ${field} » manquant.`);
    });
    const id = asText(category.id);
    if (id && categoryIds.has(id)) errors.push(`${label} : identifiant « ${id} » en double.`);
    if (id) categoryIds.add(id);
  });

  const solutionIds = new Set();
  solutions.forEach((solution, index) => {
    const label = `Solution ${index + 1}`;
    if (!solution || typeof solution !== "object" || Array.isArray(solution)) {
      errors.push(`${label} : structure illisible.`);
      return;
    }
    const id = asText(solution.id);
    if (!id) {
      errors.push(`${label} : identifiant manquant.`);
    } else if (solutionIds.has(id)) {
      errors.push(`${label} : identifiant « ${id} » en double.`);
    } else {
      solutionIds.add(id);
    }

    REQUIRED_SOLUTION_FIELDS.forEach((field) => {
      if (!(field in solution)) errors.push(`${label} : champ « ${field} » manquant.`);
    });

    ["title", "summary", "purpose", "difficulty", "costDetails", "advice", "privacyNote"].forEach((field) => {
      if (!asText(solution[field])) errors.push(`${label} : champ « ${field} » vide.`);
    });

    ["audience", "advantages", "limitations"].forEach((field) => {
      if (asTextArray(solution[field]).length === 0) {
        errors.push(`${label} : la liste « ${field} » doit contenir au moins une entrée.`);
      }
    });

    if (!Array.isArray(solution.platforms)) {
      errors.push(`${label} : le champ « platforms » doit être un tableau.`);
    }

    if (!Array.isArray(solution.sources) || solution.sources.length === 0) {
      errors.push(`${label} : au moins une source est attendue.`);
    } else {
      solution.sources.forEach((source, sourceIndex) => {
        if (!source || typeof source !== "object") {
          errors.push(`${label}, source ${sourceIndex + 1} : structure illisible.`);
          return;
        }
        ["organization", "title", "url"].forEach((field) => {
          if (!asText(source[field])) errors.push(`${label}, source ${sourceIndex + 1} : champ « ${field} » manquant.`);
        });
        if (asText(source.url) && !safeHttpsUrl(source.url)) {
          errors.push(`${label}, source ${sourceIndex + 1} : URL non HTTPS.`);
        }
      });
    }

    if (!COST_VALUES.has(solution.cost)) errors.push(`${label} : coût « ${solution.cost} » inconnu.`);
    if (!Object.prototype.hasOwnProperty.call(STATUS_INFO, solution.verificationStatus)) {
      errors.push(`${label} : statut de vérification « ${solution.verificationStatus} » inconnu.`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(asText(solution.lastVerified))) {
      errors.push(`${label} : date de vérification invalide.`);
    }
    if (!safeHttpsUrl(solution.officialUrl)) errors.push(`${label} : URL officielle non HTTPS.`);

    const category = asText(solution.category);
    if (category && categoryIds.size > 0 && !categoryIds.has(category)) {
      errors.push(`${label} : catégorie « ${category} » inconnue.`);
    }
  });

  return { ok: errors.length === 0, errors };
}

/* ------------------------------------------------------------------ */
/* Recherche et filtres                                                */
/* ------------------------------------------------------------------ */

function coreText(solution) {
  return normalizeText([solution.summary, solution.purpose].join(" "));
}

function otherText(solution, categoryTitles) {
  return normalizeText(
    [
      solution.editor,
      categoryTitles.get(solution.category) || "",
      asTextArray(solution.audience).join(" "),
      asTextArray(solution.platforms).join(" "),
    ].join(" ")
  );
}

function searchableText(solution, categoryTitles) {
  return [
    normalizeText(solution.title),
    coreText(solution),
    otherText(solution, categoryTitles),
  ].join(" ");
}

export function matchesQuery(solution, tokens, categoryTitles = new Map()) {
  if (tokens.length === 0) return true;
  const haystack = searchableText(solution, categoryTitles);
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Classement : le titre prime, puis le résumé et la finalité, puis les autres
 * champs (éditeur, catégorie, public, plateformes).
 */
export function relevanceScore(solution, tokens, categoryTitles = new Map()) {
  if (tokens.length === 0) return 0;

  const title = normalizeText(solution.title);
  const core = coreText(solution);
  const other = otherText(solution, categoryTitles);

  return tokens.reduce((score, token) => {
    if (title.includes(token)) return score + 3;
    if (core.includes(token)) return score + 2;
    if (other.includes(token)) return score + 1;
    return score;
  }, 0);
}

export function rankSolutions(solutions, tokens, categoryTitles = new Map()) {
  return [...solutions].sort((a, b) => {
    const delta = relevanceScore(b, tokens, categoryTitles) - relevanceScore(a, tokens, categoryTitles);
    if (delta !== 0) return delta;
    return String(a.title).localeCompare(String(b.title), "fr");
  });
}

/**
 * Applique recherche, catégorie et coût de façon cumulative.
 */
export function filterSolutions(solutions, options = {}) {
  const tokens = tokenize(options.query || "");
  const category = options.category || "all";
  const cost = options.cost || "all";
  const categoryTitles = options.categoryTitles instanceof Map ? options.categoryTitles : new Map();

  const filtered = solutions.filter((solution) => {
    if (category !== "all" && solution.category !== category) return false;
    if (cost !== "all" && solution.cost !== cost) return false;
    return matchesQuery(solution, tokens, categoryTitles);
  });

  return tokens.length === 0 ? filtered : rankSolutions(filtered, tokens, categoryTitles);
}

/* ------------------------------------------------------------------ */
/* Construction DOM (aucun innerHTML avec des données)                  */
/* ------------------------------------------------------------------ */

function el(tag, options = {}) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = String(options.text);
  if (options.attrs) {
    Object.entries(options.attrs).forEach(([name, value]) => {
      if (value !== null && value !== undefined && value !== false) {
        node.setAttribute(name, String(value));
      }
    });
  }
  return node;
}

function appendChildren(parent, children) {
  children.filter(Boolean).forEach((child) => parent.appendChild(child));
  return parent;
}

function textList(items, className) {
  const list = el("ul", { className });
  items.forEach((item) => list.appendChild(el("li", { text: item })));
  return list;
}

function labelledBlock(title, content, className = "solutions-block") {
  const block = el("section", { className });
  block.appendChild(el("h3", { className: "solutions-block__title", text: title }));
  appendChildren(block, Array.isArray(content) ? content : [content]);
  return block;
}

function statusChip(solution) {
  const info = statusInfo(solution.verificationStatus);
  const chip = el("span", {
    className: `solutions-status-chip ${info.modifier}`,
    text: info.label,
    attrs: { title: `Statut de vérification : ${info.label}` },
  });
  return chip;
}

function factList(solution) {
  const list = el("dl", { className: "solutions-card__facts" });
  const facts = [
    ["Nature", natureLabel(solution.nature)],
    ["Public", asTextArray(solution.audience).join(", ")],
    ["Difficulté", solution.difficulty],
    ["Coût", costLabel(solution.cost)],
  ];
  facts.forEach(([term, value]) => {
    if (!value) return;
    list.appendChild(el("dt", { text: term }));
    list.appendChild(el("dd", { text: value }));
  });
  return list;
}

function buildCard(solution, refs) {
  const card = el("article", { className: "glass-card solutions-card" });

  const head = el("div", { className: "solutions-card__head" });
  head.appendChild(
    el("span", {
      className: "solutions-card__category",
      text: state.categoryTitles.get(solution.category) || solution.category,
    })
  );
  head.appendChild(statusChip(solution));
  card.appendChild(head);

  card.appendChild(el("h3", { className: "section-heading--sm solutions-card__title", text: solution.title }));
  card.appendChild(el("p", { className: "section-text", text: solution.summary }));
  card.appendChild(factList(solution));

  const toggle = el("button", {
    className: "btn btn-secondary solutions-card__action",
    text: "Voir le détail",
    attrs: {
      type: "button",
      "data-solution-id": solution.id,
      "aria-expanded": "false",
    },
  });
  if (refs.detail && refs.detail.id) toggle.setAttribute("aria-controls", refs.detail.id);
  card.appendChild(toggle);

  return card;
}

function sourceItem(source) {
  const item = el("li", { className: "solutions-source" });
  item.appendChild(el("span", { className: "solutions-source__org", text: source.organization }));

  const url = safeHttpsUrl(source.url);
  if (url) {
    item.appendChild(
      el("a", {
        className: "solutions-source__link",
        text: source.title,
        attrs: { href: url, target: "_blank", rel: "noopener noreferrer" },
      })
    );
  } else {
    item.appendChild(el("span", { className: "solutions-source__title", text: source.title }));
  }
  return item;
}

function buildDetail(solution, onClose) {
  const panel = el("div", { className: "glass-card solutions-detail" });

  const close = el("button", {
    className: "btn btn-secondary solutions-detail__close",
    text: "Fermer le détail",
    attrs: { type: "button" },
  });
  close.addEventListener("click", onClose);

  const head = el("div", { className: "solutions-detail__head" });
  head.appendChild(el("span", { className: "solutions-card__category", text: state.categoryTitles.get(solution.category) || solution.category }));
  head.appendChild(statusChip(solution));
  head.appendChild(close);
  panel.appendChild(head);

  const heading = el("h2", {
    className: "section-heading--sm",
    text: solution.title,
    attrs: { tabindex: "-1" },
  });
  panel.appendChild(heading);
  if (asText(solution.editor)) {
    panel.appendChild(el("p", { className: "solutions-detail__editor", text: solution.editor }));
  }

  panel.appendChild(el("p", { className: "section-text", text: solution.summary }));

  panel.appendChild(labelledBlock("Problème auquel elle répond", el("p", { className: "section-text", text: solution.purpose })));

  const audience = asTextArray(solution.audience);
  if (audience.length > 0) {
    panel.appendChild(labelledBlock("Public concerné", textList(audience, "solutions-detail__list")));
  }

  const advantages = asTextArray(solution.advantages);
  if (advantages.length > 0) {
    panel.appendChild(labelledBlock("Avantages", textList(advantages, "solutions-detail__list")));
  }

  const limitations = asTextArray(solution.limitations);
  if (limitations.length > 0) {
    panel.appendChild(labelledBlock("Limites et précautions", textList(limitations, "solutions-detail__list")));
  }

  const conditions = el("div", { className: "solutions-detail__conditions" });
  conditions.appendChild(labelledBlock("Coût", el("p", { className: "section-text", text: solution.costDetails })));
  conditions.appendChild(
    labelledBlock(
      "Licence",
      appendChildren(el("div"), [
        el("p", {
          className: "section-text",
          text: asText(solution.license) ? solution.license : "Non applicable ou non confirmée",
        }),
        asText(solution.licenseNote) ? el("p", { className: "section-text", text: solution.licenseNote }) : null,
      ])
    )
  );

  const platforms = asTextArray(solution.platforms);
  if (platforms.length > 0) {
    conditions.appendChild(labelledBlock("Plateformes", textList(platforms, "solutions-detail__list")));
  }
  panel.appendChild(conditions);

  panel.appendChild(labelledBlock("Conseil d'usage", el("p", { className: "section-text", text: solution.advice })));
  panel.appendChild(labelledBlock("Données et vie privée", el("p", { className: "section-text", text: solution.privacyNote })));

  if (Array.isArray(solution.sources) && solution.sources.length > 0) {
    const sourcesList = el("ul", { className: "solutions-sources__list" });
    solution.sources.forEach((source) => sourcesList.appendChild(sourceItem(source)));
    panel.appendChild(labelledBlock("Sources", sourcesList, "solutions-sources"));
  }

  const footer = el("div", { className: "solutions-detail__footer" });
  const verified = formatDateFr(solution.lastVerified);
  if (verified) {
    footer.appendChild(el("p", { className: "solutions-detail__date", text: `Dernière vérification : ${verified}` }));
  }

  const officialUrl = safeHttpsUrl(solution.officialUrl);
  if (officialUrl) {
    footer.appendChild(
      el("a", {
        className: "btn btn-primary",
        text: "Ouvrir le site officiel",
        attrs: { href: officialUrl, target: "_blank", rel: "noopener noreferrer" },
      })
    );
  }
  panel.appendChild(footer);

  return panel;
}

/* ------------------------------------------------------------------ */
/* Rendu                                                               */
/* ------------------------------------------------------------------ */

function setStatus(refs, message) {
  if (refs.status) refs.status.textContent = message;
}

function setCount(refs, visible, total) {
  if (!refs.count) return;
  refs.count.textContent = `${visible} solution${visible > 1 ? "s" : ""} affichée${visible > 1 ? "s" : ""} sur ${total}`;
}

function renderFilterButtons(container, items, dataAttribute, currentValue, onSelect) {
  if (!container) return;

  const signature = items.map((item) => item.value).join("|");

  // Les boutons ne sont créés qu'une fois : un nouveau rendu ne fait que
  // mettre à jour aria-pressed, ce qui évite d'empiler des écouteurs.
  if (container.dataset.filterSignature !== signature) {
    container.replaceChildren();
    items.forEach((item) => {
      const button = el("button", {
        className: "btn btn-secondary",
        text: item.label,
        attrs: {
          type: "button",
          [dataAttribute]: item.value,
          "aria-pressed": "false",
        },
      });
      button.addEventListener("click", () => onSelect(item.value));
      container.appendChild(button);
    });
    container.dataset.filterSignature = signature;
  }

  container.querySelectorAll(`[${dataAttribute}]`).forEach((button) => {
    button.setAttribute("aria-pressed", button.getAttribute(dataAttribute) === currentValue ? "true" : "false");
  });
}

function renderFilters(refs) {
  const categoryItems = [{ value: "all", label: "Toutes les catégories" }].concat(
    state.categories.map((category) => ({ value: category.id, label: category.title }))
  );
  renderFilterButtons(refs.filters, categoryItems, "data-category", state.category, (value) => {
    state.category = value;
    renderAll(refs);
  });

  const presentCosts = COST_ORDER.filter((cost) => state.solutions.some((solution) => solution.cost === cost));
  if (refs.costs && presentCosts.length > 0) {
    const costItems = [{ value: "all", label: "Tous les coûts" }].concat(
      presentCosts.map((cost) => ({ value: cost, label: costLabel(cost) }))
    );
    renderFilterButtons(refs.costs, costItems, "data-cost", state.cost, (value) => {
      state.cost = value;
      renderAll(refs);
    });
  }
}

function setExpanded(refs, id) {
  refs.list.querySelectorAll("[data-solution-id]").forEach((button) => {
    const isOpen = button.getAttribute("data-solution-id") === id;
    button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    button.textContent = isOpen ? "Masquer le détail" : "Voir le détail";
  });
}

function closeDetail(refs) {
  const previousId = state.openId;
  const focusWasInside = Boolean(
    refs.detail && document.activeElement && refs.detail.contains(document.activeElement)
  );

  state.openId = null;
  if (!refs.detail) return;
  refs.detail.replaceChildren();
  refs.detail.hidden = true;
  setExpanded(refs, null);

  // Fermeture au clavier ou depuis le panneau : le focus revient à la carte d'origine.
  if (focusWasInside && previousId && refs.list) {
    const trigger = refs.list.querySelector(`[data-solution-id="${previousId}"]`);
    if (trigger && typeof trigger.focus === "function") trigger.focus();
  }
}

function openDetail(refs, solution) {
  if (!refs.detail) return;

  state.openId = solution.id;
  refs.detail.replaceChildren(buildDetail(solution, () => closeDetail(refs)));
  refs.detail.hidden = false;
  setExpanded(refs, solution.id);

  const heading = refs.detail.querySelector("h2");
  if (heading && typeof heading.focus === "function") heading.focus({ preventScroll: true });

  const reduceMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof refs.detail.scrollIntoView === "function") {
    refs.detail.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
}

function renderList(refs) {
  const visible = filterSolutions(state.solutions, {
    query: state.query,
    category: state.category,
    cost: state.cost,
    categoryTitles: state.categoryTitles,
  });

  state.totals = { visible: visible.length, total: state.solutions.length };
  refs.list.replaceChildren();

  if (visible.length === 0) {
    refs.list.appendChild(
      el("p", {
        className: "section-text solutions-empty",
        text: "Aucune solution ne correspond à cette recherche. Modifiez les mots recherchés ou réinitialisez les filtres.",
      })
    );
    setStatus(refs, "Aucun résultat.");
    setCount(refs, 0, state.solutions.length);
    closeDetail(refs);
    return;
  }

  const grid = el("div", { className: "solutions-grid" });
  visible.forEach((solution) => grid.appendChild(buildCard(solution, refs)));
  refs.list.appendChild(grid);

  if (state.openId) {
    const stillVisible = visible.some((solution) => solution.id === state.openId);
    if (!stillVisible) closeDetail(refs);
  }

  setCount(refs, visible.length, state.solutions.length);
  // Le compteur porte déjà l'information : on évite une double annonce aria-live.
  setStatus(refs, "");
}

function renderAll(refs) {
  renderFilters(refs);
  renderList(refs);
}

/* ------------------------------------------------------------------ */
/* Chargement et initialisation                                        */
/* ------------------------------------------------------------------ */

async function fetchSolutions() {
  let response;
  try {
    response = await fetch(dataUrl);
  } catch {
    throw new Error("Impossible de charger les fiches : le réseau est indisponible.");
  }
  if (!response.ok) {
    throw new Error(`Chargement des solutions impossible (${response.status}).`);
  }
  try {
    return await response.json();
  } catch {
    throw new Error("Le fichier des solutions est illisible : le JSON est invalide.");
  }
}

function renderError(container, message) {
  container.replaceChildren();
  const box = el("div", { className: "glass-card solutions-error" });
  box.appendChild(el("p", { className: "section-text", text: message }));
  box.appendChild(
    el("p", {
      className: "section-text",
      text: "Les fiches ne peuvent pas être affichées pour le moment. Rechargez la page ou consultez le fichier de données du projet.",
    })
  );
  container.appendChild(box);
}

export async function initSolutionsPage() {
  if (typeof document === "undefined") return;

  const list = document.getElementById(MOUNT_IDS.list);
  if (!list) {
    console.warn(
      `[solutions] Conteneur #${MOUNT_IDS.list} introuvable : le module est chargé mais la page n'est pas encore raccordée.`
    );
    return;
  }

  const refs = {
    list,
    detail: document.getElementById(MOUNT_IDS.detail),
    status: document.getElementById(MOUNT_IDS.status),
    search: document.getElementById(MOUNT_IDS.search),
    filters: document.getElementById(MOUNT_IDS.filters),
    costs: document.getElementById(MOUNT_IDS.costs),
    reset: document.getElementById(MOUNT_IDS.reset),
    count: document.getElementById(MOUNT_IDS.count),
  };

  if (!refs.detail) {
    console.warn(`[solutions] Conteneur #${MOUNT_IDS.detail} introuvable : le détail ne pourra pas s'ouvrir.`);
  }

  setStatus(refs, "Chargement des solutions…");

  let payload;
  try {
    payload = await fetchSolutions();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inconnue pendant le chargement.";
    setStatus(refs, message);
    renderError(list, message);
    return;
  }

  const validation = validateData(payload);
  if (!validation.ok) {
    const message = "Les données des solutions sont incomplètes ou invalides.";
    console.error("[solutions] Validation échouée :", validation.errors);
    setStatus(refs, message);
    renderError(list, message);
    return;
  }

  state.categories = payload.categories;
  state.solutions = payload.solutions;
  state.categoryTitles = new Map(payload.categories.map((category) => [category.id, category.title]));

  if (refs.detail) {
    refs.detail.hidden = true;
    refs.detail.setAttribute("aria-live", "polite");
    refs.detail.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDetail(refs);
        event.stopPropagation();
      }
    });
  }

  if (refs.search) {
    let timer = 0;
    refs.search.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        state.query = refs.search.value;
        renderList(refs);
      }, 150);
    });
  }

  if (refs.reset) {
    refs.reset.addEventListener("click", () => {
      state.query = "";
      state.category = "all";
      state.cost = "all";
      if (refs.search) refs.search.value = "";
      closeDetail(refs);
      renderAll(refs);
      if (refs.search) refs.search.focus();
    });
  }

  if (refs.list) {
    refs.list.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest("[data-solution-id]");
      if (!button) return;

      const id = button.getAttribute("data-solution-id");
      const solution = state.solutions.find((item) => item.id === id);
      if (!solution) return;

      if (state.openId === id) {
        closeDetail(refs);
        return;
      }
      openDetail(refs, solution);
    });
  }

  renderAll(refs);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSolutionsPage, { once: true });
  } else {
    initSolutionsPage();
  }
}
