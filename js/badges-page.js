import { initProgress, getProgress, getTotalXp } from "./progress.js";
import { BADGES, getUnlockedBadges, MISSION_IDS } from "./badges.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getCondition(badge) {
  switch (badge.id) {
    case "premier-pas":
      return "Terminer la première étape d'une mission.";
    case "reparateur-village":
      return "Terminer la Mission 1 : Sauver les ordinateurs.";
    case "gardien-libre":
      return "Terminer la Mission 2 : Découvrir les logiciels libres.";
    case "protecteur-donnees":
      return "Terminer la Mission 3 : Protéger les données de l'école.";
    case "champion-nird":
      return "Obtenir un score de 9/10 ou plus au quiz.";
    case "heros-village":
      return "Terminer les trois missions.";
    default:
      return "";
  }
}

function isBadgeUnlocked(badge, progress) {
  if (!progress) return false;
  const unlocked = new Set(getUnlockedBadges(progress));
  return unlocked.has(badge.id);
}

function getProgressTowardsBadge(badge, progress) {
  if (!progress) return { current: 0, total: 1 };

  switch (badge.id) {
    case "premier-pas": {
      const hasStep = Object.values(progress.missions).some(
        (m) => Array.isArray(m.completedSteps) && m.completedSteps.length > 0
      );
      return { current: hasStep ? 1 : 0, total: 1 };
    }
    case "reparateur-village":
      return { current: progress.missions["1"]?.completed === true ? 1 : 0, total: 1 };
    case "gardien-libre":
      return { current: progress.missions["2"]?.completed === true ? 1 : 0, total: 1 };
    case "protecteur-donnees":
      return { current: progress.missions["3"]?.completed === true ? 1 : 0, total: 1 };
    case "champion-nird": {
      const best = progress.quiz?.bestCorrect ?? 0;
      return { current: best, total: 9 };
    }
    case "heros-village": {
      const completed = MISSION_IDS.filter((id) => progress.missions[id]?.completed === true).length;
      return { current: completed, total: 3 };
    }
    default:
      return { current: 0, total: 1 };
  }
}

function renderBadges() {
  const progress = getProgress();
  const totalXp = progress ? getTotalXp(progress) : 0;
  const unlocked = new Set(getUnlockedBadges(progress));

  const summary = document.getElementById("badges-summary");
  if (summary) {
    summary.innerHTML = `
      <div class="glass-card">
        <span class="section-eyebrow">Récompenses</span>
        <h2 class="section-heading">Badges du village</h2>
        <p class="section-text">Badges débloqués : ${unlocked.size} / ${BADGES.length}</p>
        <p class="section-text">XP actuels : ${totalXp}</p>
      </div>
    `;
  }

  const list = document.getElementById("badges-list");
  if (!list) return;

  list.innerHTML = BADGES.map((badge) => {
    const isUnlocked = isBadgeUnlocked(badge, progress);
    const condition = getCondition(badge);
    const { current, total } = getProgressTowardsBadge(badge, progress);

    let progressHtml = "";
    if (!isUnlocked && total > 1) {
      progressHtml = `<p class="section-text">Progression : ${current} / ${total}</p>`;
    } else if (!isUnlocked && total === 1) {
      progressHtml = `<p class="section-text">En cours…</p>`;
    }

    return `
      <article class="glass-card badge-card ${isUnlocked ? "is-unlocked" : "is-locked"}">
        <div class="badge-card__header">
          <span class="badge-card__status">${isUnlocked ? "Débloqué" : "Verrouillé"}</span>
          <span class="badge-card__xp">+${badge.xp} XP</span>
        </div>
        <h2 class="section-heading--sm">${escapeHtml(badge.name)}</h2>
        <p class="section-text">${escapeHtml(condition)}</p>
        ${progressHtml}
      </article>
    `;
  }).join("");
}

function initBadgesPage() {
  initProgress();
  renderBadges();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initBadgesPage, { once: true });
} else {
  initBadgesPage();
}