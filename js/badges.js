export const MISSION_IDS = ["1", "2", "3"];

export const BADGES = [
  { id: "premier-pas", name: "Premier pas", xp: 50, conditionStatus: "implemented" },
  { id: "reparateur-village", name: "Réparateur du village", xp: 100, conditionStatus: "implemented" },
  { id: "gardien-libre", name: "Gardien du Libre", xp: 150, conditionStatus: "implemented" },
  { id: "protecteur-donnees", name: "Protecteur des données", xp: 200, conditionStatus: "implemented" },
  { id: "champion-nird", name: "Champion NIRD", xp: 250, conditionStatus: "implemented" },
  { id: "heros-village", name: "Héros du village", xp: 150, conditionStatus: "implemented" },
];

// Conditions de déblocage des badges (automatiques, basées sur l'état de progression réel)
export function getUnlockedBadges(progress) {
  if (!progress) return [];

  const unlocked = [];

  // Premier pas : première étape terminée dans n'importe quelle mission
  const hasCompletedStep = Object.values(progress.missions).some(
    (mission) => Array.isArray(mission.completedSteps) && mission.completedSteps.length > 0
  );
  if (hasCompletedStep) {
    unlocked.push("premier-pas");
  }

  // Réparateur du village : Mission 1 terminée
  if (progress.missions["1"]?.completed === true) {
    unlocked.push("reparateur-village");
  }

  // Gardien du Libre : Mission 2 terminée
  if (progress.missions["2"]?.completed === true) {
    unlocked.push("gardien-libre");
  }

  // Protecteur des données : Mission 3 terminée
  if (progress.missions["3"]?.completed === true) {
    unlocked.push("protecteur-donnees");
  }

  // Champion NIRD : meilleur score au quiz >= 9/10
  if (typeof progress.quiz?.bestCorrect === "number" && progress.quiz.bestCorrect >= 9) {
    unlocked.push("champion-nird");
  }

  // Héros du village : les trois missions terminées
  const allMissionsCompleted = MISSION_IDS.every((id) => progress.missions[id]?.completed === true);
  if (allMissionsCompleted) {
    unlocked.push("heros-village");
  }

  return unlocked;
}

export function getBadgeXp(progress) {
  const unlocked = new Set(getUnlockedBadges(progress));
  return BADGES.reduce((total, badge) => (unlocked.has(badge.id) ? total + badge.xp : total), 0);
}

export function getBadgeById(id) {
  return BADGES.find((badge) => badge.id === id) || null;
}

export function getPendingBadges() {
  return BADGES.filter((badge) => badge.conditionStatus === "pending");
}
