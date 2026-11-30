const { validateProgress } = await import('./js/storage.js');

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