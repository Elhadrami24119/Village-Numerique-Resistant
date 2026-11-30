import {
  readProgress,
  writeProgress,
  initProgress as initStoredProgress,
  resetProgress as resetStoredProgress,
  createDefaultProgress,
  validateProgress,
  MISSION_IDS,
  STEPS_PER_MISSION,
} from "./storage.js";
import { getUnlockedBadges, getBadgeXp, BADGES } from "./badges.js";

export const MISSION_REWARDS = {
  1: 250,
  2: 400,
  3: 550,
};

export const QUIZ_XP_PER_CORRECT = 10;
export const QUIZ_MAX_XP = 100;
export const TOTAL_MAX_XP = 2200;

function normalizeMissionId(missionId) {
  return String(missionId);
}

function normalizeStepId(stepId) {
  return String(stepId);
}

export function getProgress() {
  const result = readProgress();
  if (!result.ok) return null;
  return result.data;
}

export function loadProgress() {
  return readProgress();
}

export function initProgress() {
  return initStoredProgress();
}

export function resetProgress() {
  return resetStoredProgress();
}

export function getCompletedMissionsCount(progress = getProgress()) {
  if (!progress) return 0;
  return MISSION_IDS.reduce((count, missionId) => {
    return progress.missions[missionId] && progress.missions[missionId].completed ? count + 1 : count;
  }, 0);
}

export function isStepCompleted(missionId, stepId, progress = getProgress()) {
  if (!progress) return false;
  const mission = progress.missions[normalizeMissionId(missionId)];
  if (!mission) return false;
  return mission.completedSteps.includes(normalizeStepId(stepId));
}

export function isMissionCompleted(missionId, progress = getProgress()) {
  if (!progress) return false;
  const mission = progress.missions[normalizeMissionId(missionId)];
  return Boolean(mission && mission.completed);
}

export function completeStep(missionId, stepId) {
  const result = readProgress();
  if (!result.ok) {
    return { ok: false, changed: false, missionCompleted: false, error: result.error };
  }

  const id = normalizeMissionId(missionId);
  const step = normalizeStepId(stepId);

  if (!MISSION_IDS.includes(id)) {
    return { ok: false, changed: false, missionCompleted: false, error: "Mission inconnue." };
  }

  const stepNumber = Number(step);
  if (!Number.isInteger(stepNumber) || stepNumber < 1 || stepNumber > STEPS_PER_MISSION) {
    return { ok: false, changed: false, missionCompleted: false, error: "Étape invalide." };
  }

  const progress = result.data;
  const mission = progress.missions[id];

  if (!mission.completedSteps.includes(step)) {
    mission.completedSteps.push(step);
    mission.completedSteps = [...new Set(mission.completedSteps)];
  } else {
    const saved = writeProgress(progress);
    return {
      ok: saved.ok,
      changed: false,
      missionCompleted: mission.completed,
      error: saved.error || null,
    };
  }

  if (!mission.completed && mission.completedSteps.length >= STEPS_PER_MISSION) {
    mission.completed = true;
    mission.completedAt = new Date().toISOString();
  }

  progress.meta.updatedAt = new Date().toISOString();
  const saved = writeProgress(progress);

  return {
    ok: saved.ok,
    changed: true,
    missionCompleted: mission.completed,
    error: saved.error || null,
  };
}

export function recordQuizResult(correctCount) {
  const result = readProgress();
  if (!result.ok) {
    return { ok: false, improved: false, bestCorrect: 0, error: result.error };
  }

  const correct = Number(correctCount);
  if (!Number.isInteger(correct) || correct < 0 || correct > 10) {
    return { ok: false, improved: false, bestCorrect: result.data.quiz.bestCorrect, error: "Score de quiz invalide." };
  }

  const progress = result.data;
  const xp = Math.min(correct * QUIZ_XP_PER_CORRECT, QUIZ_MAX_XP);
  const improved = correct > progress.quiz.bestCorrect;

  progress.quiz.attempts += 1;
  progress.quiz.lastPlayedAt = new Date().toISOString();

  if (improved) {
    progress.quiz.bestCorrect = correct;
    progress.quiz.bestScore = correct * 10;
    progress.quiz.bestXp = xp;
  }

  progress.meta.updatedAt = new Date().toISOString();
  const saved = writeProgress(progress);

  return {
    ok: saved.ok,
    improved,
    bestCorrect: progress.quiz.bestCorrect,
    bestXp: progress.quiz.bestXp,
    error: saved.error || null,
  };
}

export function getTotalXp(progress = getProgress()) {
  if (!progress) return 0;

  let total = 0;

  for (const missionId of MISSION_IDS) {
    if (progress.missions[missionId] && progress.missions[missionId].completed) {
      total += MISSION_REWARDS[Number(missionId)] || 0;
    }
  }

  total += progress.quiz.bestXp || 0;
  total += getBadgeXp(progress);

  return total;
}

export function getProgressPercentage(progress = getProgress()) {
  if (!progress) return 0;
  return Math.round((getTotalXp(progress) / TOTAL_MAX_XP) * 100);
}

export function getAchievements(progress = getProgress()) {
  if (!progress) return [];
  const unlocked = new Set(getUnlockedBadges(progress));
  return BADGES.map((badge) => ({
    ...badge,
    unlocked: unlocked.has(badge.id),
  }));
}

export function syncBadges() {
  const result = readProgress();
  if (!result.ok) return result;

  const progress = result.data;
  const unlocked = getUnlockedBadges(progress);
  progress.badges = unlocked;
  progress.meta.updatedAt = new Date().toISOString();

  return writeProgress(progress);
}

export { BADGES };
