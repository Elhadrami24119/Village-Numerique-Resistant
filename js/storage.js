const STORAGE_KEY = "vnr.progress";
const SCHEMA_VERSION = 1;
const MISSION_IDS = ["1", "2", "3"];
const STEPS_PER_MISSION = 7;

export function createDefaultProgress() {
  const now = new Date().toISOString();
  return {
    version: SCHEMA_VERSION,
    missions: {
      "1": { completedSteps: [], completed: false, completedAt: null },
      "2": { completedSteps: [], completed: false, completedAt: null },
      "3": { completedSteps: [], completed: false, completedAt: null },
    },
    quiz: {
      bestScore: 0,
      bestCorrect: 0,
      bestXp: 0,
      attempts: 0,
      lastPlayedAt: null,
    },
    badges: [],
    meta: {
      createdAt: now,
      updatedAt: now,
      schemaVersion: SCHEMA_VERSION,
    },
  };
}

export function validateProgress(value) {
  const errors = [];

  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    errors.push("La progression doit être un objet.");
    return { valid: false, errors };
  }

  if (value.version !== SCHEMA_VERSION) {
    errors.push("Version de schéma invalide.");
  }

  if (!value.missions || typeof value.missions !== "object" || Array.isArray(value.missions)) {
    errors.push("Le champ missions est invalide.");
  } else {
    for (const missionId of MISSION_IDS) {
      const mission = value.missions[missionId];
      if (!mission || typeof mission !== "object" || Array.isArray(mission)) {
        errors.push(`Mission ${missionId} invalide.`);
        continue;
      }
      if (!Array.isArray(mission.completedSteps)) {
        errors.push(`completedSteps de la mission ${missionId} invalide.`);
      } else if (mission.completedSteps.some((step) => typeof step !== "string" && typeof step !== "number")) {
        errors.push(`Étape invalide dans la mission ${missionId}.`);
      }
      if (typeof mission.completed !== "boolean") {
        errors.push(`completed de la mission ${missionId} invalide.`);
      }

      // Cohérence completed / completedSteps
      const validStepIds = new Set(["1", "2", "3", "4", "5", "6", "7"]);

      if (mission.completed === true) {
        // Mission marquée terminée : doit avoir exactement 7 étapes valides uniques
        if (!Array.isArray(mission.completedSteps) || mission.completedSteps.length !== STEPS_PER_MISSION) {
          errors.push(`Mission ${missionId} marquée terminée mais n'a pas exactement ${STEPS_PER_MISSION} étapes (trouvé : ${mission.completedSteps?.length ?? 0}).`);
        } else {
          // Vérifier IDs valides (1-7) et pas de doublons
          const invalidSteps = mission.completedSteps.filter(s => !validStepIds.has(String(s)));
          if (invalidSteps.length > 0) {
            errors.push(`Mission ${missionId} contient des identifiants d'étapes inconnus : ${invalidSteps.join(", ")}.`);
          }
          const uniqueSteps = new Set(mission.completedSteps.map(String));
          if (uniqueSteps.size !== mission.completedSteps.length) {
            errors.push(`Mission ${missionId} contient des étapes dupliquées.`);
          }
        }
      } else if (mission.completed === false) {
        // Mission non terminée : ne doit pas avoir 7 étapes valides complètes
        if (Array.isArray(mission.completedSteps)) {
          const validSteps = mission.completedSteps.filter(s => validStepIds.has(String(s)));
          if (validSteps.length >= STEPS_PER_MISSION) {
            errors.push(`Mission ${missionId} a ${validSteps.length} étapes valides mais n'est pas marquée terminée.`);
          }
          // Vérifier doublons même si incomplète
          const uniqueSteps = new Set(mission.completedSteps.map(String));
          if (uniqueSteps.size !== mission.completedSteps.length) {
            errors.push(`Mission ${missionId} contient des étapes dupliquées.`);
          }
          // Vérifier IDs inconnus
          const invalidSteps = mission.completedSteps.filter(s => !validStepIds.has(String(s)));
          if (invalidSteps.length > 0) {
            errors.push(`Mission ${missionId} contient des identifiants d'étapes inconnus : ${invalidSteps.join(", ")}.`);
          }
        }
      }

      if (mission.completedAt !== null && typeof mission.completedAt !== "string") {
        errors.push(`completedAt de la mission ${missionId} invalide.`);
      }
    }
  }

  if (!value.quiz || typeof value.quiz !== "object" || Array.isArray(value.quiz)) {
    errors.push("Le champ quiz est invalide.");
  } else {
    const quiz = value.quiz;
    if (typeof quiz.bestScore !== "number" || quiz.bestScore < 0 || quiz.bestScore > 100) {
      errors.push("bestScore du quiz invalide.");
    }
    if (typeof quiz.bestCorrect !== "number" || quiz.bestCorrect < 0 || quiz.bestCorrect > 10) {
      errors.push("bestCorrect du quiz invalide.");
    }
    if (typeof quiz.bestXp !== "number" || quiz.bestXp < 0 || quiz.bestXp > 100) {
      errors.push("bestXp du quiz invalide.");
    }
    if (typeof quiz.attempts !== "number" || quiz.attempts < 0) {
      errors.push("attempts du quiz invalide.");
    }
    if (quiz.lastPlayedAt !== null && typeof quiz.lastPlayedAt !== "string") {
      errors.push("lastPlayedAt du quiz invalide.");
    }
  }

  if (!Array.isArray(value.badges)) {
    errors.push("Le champ badges doit être un tableau.");
  } else if (value.badges.some((badge) => typeof badge !== "string")) {
    errors.push("Les badges doivent être des chaînes.");
  }

  if (!value.meta || typeof value.meta !== "object" || Array.isArray(value.meta)) {
    errors.push("Le champ meta est invalide.");
  } else {
    if (typeof value.meta.createdAt !== "string") errors.push("createdAt invalide.");
    if (typeof value.meta.updatedAt !== "string") errors.push("updatedAt invalide.");
    if (value.meta.schemaVersion !== SCHEMA_VERSION) errors.push("schemaVersion invalide.");
  }

  return { valid: errors.length === 0, errors };
}

function getLocalStorage() {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch (error) {
    return null;
  }
  return null;
}

export function readProgress() {
  const storage = getLocalStorage();
  if (!storage) {
    return { ok: false, data: null, error: "localStorage n'est pas disponible." };
  }

  let raw = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch (error) {
    return { ok: false, data: null, error: `Lecture impossible : ${error.message}` };
  }

  if (raw === null) {
    return { ok: true, data: null, error: null };
  }

  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    return { ok: false, data: null, error: `JSON invalide : ${error.message}` };
  }

  const validation = validateProgress(parsed);
  if (!validation.valid) {
    return { ok: false, data: null, error: `Progression invalide : ${validation.errors.join(" ")}` };
  }

  return { ok: true, data: parsed, error: null };
}

export function writeProgress(progress) {
  const storage = getLocalStorage();
  if (!storage) {
    return { ok: false, error: "localStorage n'est pas disponible." };
  }

  const validation = validateProgress(progress);
  if (!validation.valid) {
    return { ok: false, error: `Progression invalide : ${validation.errors.join(" ")}` };
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    return { ok: false, error: `Écriture impossible : ${error.message}` };
  }

  return { ok: true, error: null };
}

export function initProgress() {
  const result = readProgress();
  if (!result.ok) {
    return result;
  }
  if (result.data !== null) {
    return { ok: true, data: result.data, error: null };
  }

  const created = createDefaultProgress();
  const written = writeProgress(created);
  if (!written.ok) {
    return { ok: false, data: null, error: written.error };
  }
  return { ok: true, data: created, error: null };
}

export function resetProgress() {
  const created = createDefaultProgress();
  const written = writeProgress(created);
  if (!written.ok) {
    return { ok: false, data: null, error: written.error };
  }
  return { ok: true, data: created, error: null };
}

export { STORAGE_KEY, SCHEMA_VERSION, MISSION_IDS, STEPS_PER_MISSION };
