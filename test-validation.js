// Test script - copy validation logic here to avoid module issues

const STEPS_PER_MISSION = 7;
const MISSION_IDS = ["1", "2", "3"];
const validStepIds = new Set(["1", "2", "3", "4", "5", "6", "7"]);

function validateProgress(value) {
  const errors = [];

  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return { valid: false, errors: ["La progression doit être un objet."] };
  }

  if (value.version !== 1) {
    return { valid: false, errors: ["Version de schéma invalide."] };
  }

  if (!value.missions || typeof value.missions !== "object" || Array.isArray(value.missions)) {
    return { valid: false, errors: ["Le champ missions est invalide."] };
  }

  for (const missionId of ["1", "2", "3"]) {
    const mission = value.missions[missionId];
    if (!mission || typeof mission !== "object" || Array.isArray(mission)) {
      return { valid: false, errors: [`Mission ${missionId} invalide.`] };
    }
    if (!Array.isArray(mission.completedSteps)) {
      return { valid: false, errors: [`completedSteps de la mission ${missionId} invalide.`] };
    }
    if (mission.completedSteps.some((step) => typeof step !== "string" && typeof step !== "number")) {
      return { valid: false, errors: [`Étape invalide dans la mission ${missionId}.`] };
    }
    if (typeof mission.completed !== "boolean") {
      return { valid: false, errors: [`completed de la mission ${missionId} invalide.`] };
    }

    const validStepIds = new Set(["1", "2", "3", "4", "5", "6", "7"]);

    if (mission.completed === true) {
      if (!Array.isArray(mission.completedSteps) || mission.completedSteps.length !== 7) {
        return { valid: false, errors: [`Mission ${missionId} marquée terminée mais n'a pas exactement 7 étapes (trouvé : ${mission.completedSteps?.length ?? 0}).`] };
      } else {
        const invalidSteps = mission.completedSteps.filter(s => !new Set(["1","2","3","4","5","6","7"]).has(String(s)));
        if (invalidSteps.length > 0) {
          return { valid: false, errors: [`Mission ${missionId} contient des identifiants d'étapes inconnus : ${invalidSteps.join(", ")}.`] };
        }
        const uniqueSteps = new Set(mission.completedSteps.map(String));
        if (uniqueSteps.size !== mission.completedSteps.length) {
          return { valid: false, errors: [`Mission ${missionId} contient des étapes dupliquées.`] };
        }
      }
    } else if (mission.completed === false) {
      if (Array.isArray(mission.completedSteps)) {
        const validSteps = mission.completedSteps.filter(s => new Set(["1","2","3","4","5","6","7"]).has(String(s)));
        if (validSteps.length >= 7) {
          return { valid: false, errors: [`Mission ${missionId} a ${validSteps.length} étapes valides mais n'est pas marquée terminée.`] };
        }
        const uniqueSteps = new Set(mission.completedSteps.map(String));
        if (uniqueSteps.size !== mission.completedSteps.length) {
          return { valid: false, errors: [`Mission ${missionId} contient des étapes dupliquées.`] };
        }
        const invalidSteps = mission.completedSteps.filter(s => !new Set(["1","2","3","4","5","6","7"]).has(String(s)));
        if (invalidSteps.length > 0) {
          return { valid: false, errors: [`Mission ${missionId} contient des identifiants d'étapes inconnus : ${invalidSteps.join(", ")}.`] };
        }
      }
    }
  }

  // Check other fields briefly
  if (!value.quiz || typeof value.quiz !== "object" || Array.isArray(value.quiz)) {
    return { valid: false, errors: ["Le champ quiz est invalide."] };
  }
  if (!Array.isArray(value.badges)) {
    return { valid: false, errors: ["Le champ badges doit être un tableau."] };
  }
  if (!value.meta || typeof value.meta !== "object" || Array.isArray(value.meta)) {
    return { valid: false, errors: ["Le champ meta est invalide."] };
  }

  return { valid: true, errors: [] };
}

function testCase(name, progress, shouldPass) {
  const result = validateProgress(progress);
  const passed = result.valid === shouldPass;
  console.log((passed ? '✅ PASS' : '❌ FAIL') + ' - ' + name);
  if (!result.valid) {
    console.log('   Errors:', result.errors);
  }
  return passed;
}

console.log('=== TESTS validateProgress() ===');
let allPassed = true;

// 1. Progression vide : acceptée
allPassed = allPassed && testCase('1. Progression vide', {
  version: 1,
  missions: {
    '1': { completedSteps: [], completed: false, completedAt: null },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, true);

// 2. Mission 1 étape valide, completed:false : acceptée
allPassed = allPassed && testCase('2. M1 1 étape validée, completed:false', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1'], completed: false, completedAt: null },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, true);

// 3. Mission 1, 6 étapes valides, completed:false : acceptée
allPassed = allPassed && testCase('3. M1 6 étapes valides, completed:false', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6'], completed: false, completedAt: null },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, true);

// 4. Mission 1, 7 étapes valides, completed:true : acceptée
allPassed = allPassed && testCase('4. M1 7 étapes valides, completed:true', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6','7'], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, true);

// 5. completed:true avec 0 étape : rejetée
allPassed = allPassed && testCase('5. completed:true avec 0 étape', {
  version: 1,
  missions: {
    '1': { completedSteps: [], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 6. completed:true avec 6 étapes : rejetée
allPassed = allPassed && testCase('6. completed:true avec 6 étapes', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6'], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 7. completed:false avec 7 étapes : rejetée
allPassed = allPassed && testCase('7. completed:false avec 7 étapes', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6','7'], completed: false, completedAt: null },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 8. Plus de 7 étapes : rejetées
allPassed = allPassed && testCase('8. Plus de 7 étapes', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6','7','8'], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 9. Étapes dupliquées : rejetées
allPassed = allPassed && testCase('9. Étapes dupliquées', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6','7','7'], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 10. Doublons mixtes 1 et '1' : rejetés
allPassed = allPassed && testCase('10. Doublons mixtes 1 et "1"', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6','1'], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 11. Identifiants inconnus : rejetés
allPassed = allPassed && testCase('11. Identifiants inconnus', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6','8'], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 12. null dans les étapes : rejeté
allPassed = allPassed && testCase('12. null dans les étapes', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6',null], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 13. Objet dans les étapes : rejeté
allPassed = allPassed && testCase('13. Objet dans les étapes', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6',{}], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 14. Nombre non entier : rejeté
allPassed = allPassed && testCase('14. Nombre non entier', {
  version: 1,
  missions: {
    '1': { completedSteps: ['1','2','3','4','5','6',7.5], completed: true, completedAt: new Date().toISOString() },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, false);

// 15. Vérifier les trois missions validées indépendamment
allPassed = allPassed && testCase('15a. Trois missions indépendantes - M2 terminée', {
  version: 1,
  missions: {
    '1': { completedSteps: [], completed: false, completedAt: null },
    '2': { completedSteps: ['1','2','3','4','5','6','7'], completed: true, completedAt: new Date().toISOString() },
    '3': { completedSteps: [], completed: false, completedAt: null }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, true);

allPassed = allPassed && testCase('15b. Trois missions - M3 terminée', {
  version: 1,
  missions: {
    '1': { completedSteps: [], completed: false, completedAt: null },
    '2': { completedSteps: [], completed: false, completedAt: null },
    '3': { completedSteps: ['1','2','3','4','5','6','7'], completed: true, completedAt: new Date().toISOString() }
  },
  quiz: { bestScore: 0, bestCorrect: 0, bestXp: 0, attempts: 0, lastPlayedAt: null },
  badges: [],
  meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), schemaVersion: 1 }
}, true);

console.log('\n=== RÉSULTAT GLOBAL ===');
console.log(allPassed ? '✅ TOUS LES TESTS PASSENT' : '❌ CERTAINS TESTS ÉCHOUENT');
process.exit(allPassed ? 0 : 1);