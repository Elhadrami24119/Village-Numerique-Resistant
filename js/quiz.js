import {
  initProgress,
  getProgress,
  recordQuizResult,
  getTotalXp,
  getAchievements,
} from "./progress.js";

const quizUrl = new URL("../data/quiz-questions.json", import.meta.url);

let quizData = { themes: [], questions: [] };
let currentQuestions = [];
let currentIndex = 0;
let currentScore = 0;
let answered = false;
let selectedTheme = null;
let championNirdWasUnlocked = false;

async function loadQuizData() {
  const response = await fetch(quizUrl);
  if (!response.ok) throw new Error(`Chargement du quiz impossible (${response.status}).`);
  quizData = await response.json();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getBestScore() {
  const progress = getProgress();
  return progress ? progress.quiz.bestCorrect : 0;
}

function renderThemes() {
  const container = document.getElementById("quiz-themes");
  if (!container) return;

  container.innerHTML = quizData.themes.map((theme) => `
    <button type="button" class="btn btn-secondary quiz-theme-button" data-theme="${escapeHtml(theme)}">
      ${escapeHtml(theme)}
    </button>
  `).join("");

  container.querySelectorAll(".quiz-theme-button").forEach((button) => {
    button.addEventListener("click", () => startQuiz(button.dataset.theme));
  });
}

function renderBestScore() {
  const element = document.getElementById("quiz-best");
  if (!element) return;
  const best = getBestScore();
  const totalXp = getProgress() ? getTotalXp(getProgress()) : 0;
  element.innerHTML = `
    <div class="glass-card">
      <span class="section-eyebrow">Meilleure performance</span>
      <p class="section-text">Meilleur score : ${best} / 10</p>
      <p class="section-text">XP actuels : ${totalXp}</p>
    </div>
  `;
}

function startQuiz(theme) {
  const questions = quizData.questions.filter((q) => q.theme === theme);

  if (questions.length === 0) {
    const container = document.getElementById("quiz-question");
    if (container) {
      container.innerHTML = `<div class="glass-card"><p class="section-text">Ce thème sera bientôt disponible.</p></div>`;
    }
    return;
  }

  selectedTheme = theme;
  currentQuestions = questions.slice(0, 10);
  currentIndex = 0;
  currentScore = 0;
  answered = false;
  championNirdWasUnlocked = false;

  const title = document.getElementById("quiz-title");
  if (title) title.textContent = `Quiz : ${theme}`;

  renderQuestion();
}

function renderQuestion() {
  const container = document.getElementById("quiz-question");
  if (!container) return;

  if (currentQuestions.length === 0) {
    container.innerHTML = `<div class="glass-card"><p class="section-text">Ce thème sera bientôt disponible.</p></div>`;
    return;
  }

  if (currentIndex >= currentQuestions.length) {
    renderResult();
    return;
  }

  const question = currentQuestions[currentIndex];
  answered = false;

  container.innerHTML = `
    <div class="glass-card quiz-question-card">
      <span class="section-eyebrow">Question ${currentIndex + 1} / ${currentQuestions.length}</span>
      <h2 class="section-heading--sm">${escapeHtml(question.question)}</h2>
      <div class="quiz-choices">
        ${question.choices.map((choice, index) => `
          <button type="button" class="btn btn-secondary quiz-choice" data-index="${index}">
            ${escapeHtml(choice)}
          </button>
        `).join("")}
      </div>
      <div class="quiz-feedback" id="quiz-feedback"></div>
      <div class="quiz-actions">
        <button type="button" class="btn btn-primary" id="quiz-next" disabled>Suivant</button>
      </div>
    </div>
  `;

  container.querySelectorAll(".quiz-choice").forEach((button) => {
    button.addEventListener("click", () => answerQuestion(Number(button.dataset.index)));
  });

  const nextButton = document.getElementById("quiz-next");
  if (nextButton) {
    nextButton.onclick = () => {
      if (!answered) return;
      currentIndex += 1;
      renderQuestion();
    };
  }
}

function answerQuestion(index) {
  if (answered) return;
  answered = true;

  const question = currentQuestions[currentIndex];
  const isCorrect = index === question.answer;

  if (isCorrect) currentScore += 1;

  const choices = document.querySelectorAll(".quiz-choice");
  choices.forEach((button, buttonIndex) => {
    button.disabled = true;
    if (buttonIndex === question.answer) button.classList.add("is-correct");
    if (buttonIndex === index && !isCorrect) button.classList.add("is-wrong");
  });

  const feedback = document.getElementById("quiz-feedback");
  if (feedback) {
    feedback.innerHTML = `
      <p class="section-text ${isCorrect ? "quiz-correct" : "quiz-wrong"}">
        ${isCorrect ? "Bonne réponse." : "Mauvaise réponse."}
      </p>
      <p class="section-text">${escapeHtml(question.explanation)}</p>
    `;
  }

  const nextButton = document.getElementById("quiz-next");
  if (nextButton) nextButton.disabled = false;
}

function renderResult() {
  const container = document.getElementById("quiz-question");
  if (!container) return;

  // Get previous best XP and correct count before recording result
  const progressBefore = getProgress();
  const previousBestXp = progressBefore?.quiz?.bestXp ?? 0;
  const previousBestCorrect = progressBefore?.quiz?.bestCorrect ?? 0;

  const result = recordQuizResult(currentScore);
  const xpEarned = Math.min(currentScore * 10, 100);
  const xpDelta = result.improved ? xpEarned - previousBestXp : 0;
  const achievements = getAchievements(getProgress());
  const championUnlocked = achievements.find((badge) => badge.id === "champion-nird")?.unlocked;

  // Check if Champion NIRD was just unlocked in this session
  const championJustUnlocked = championUnlocked && !championNirdWasUnlocked && previousBestCorrect < 9;

  container.innerHTML = `
    <div class="glass-card quiz-result-card">
      <span class="section-eyebrow">Résultat</span>
      <h2 class="section-heading--sm">Quiz terminé</h2>
      <p class="section-text">Score : ${currentScore} / ${currentQuestions.length}</p>
      <p class="section-text">${result.improved ? `+${xpDelta} XP obtenus` : "Aucun XP supplémentaire obtenu."}</p>
      <p class="section-text">${result.improved ? "Meilleure performance mise à jour." : "La meilleure performance existante est conservée."}</p>
      ${championJustUnlocked ? '<p class="section-text quiz-correct">Badge Champion NIRD débloqué !</p>' : ""}
      <button type="button" class="btn btn-primary" id="quiz-restart">Recommencer</button>
    </div>
  `;

  const restart = document.getElementById("quiz-restart");
  if (restart) {
    restart.addEventListener("click", () => {
      if (selectedTheme) startQuiz(selectedTheme);
    });
  }

  // Update the flag after rendering
  if (championUnlocked) {
    championNirdWasUnlocked = true;
  }

  renderBestScore();
}

async function initQuizPage() {
  initProgress();
  await loadQuizData();
  renderThemes();
  renderBestScore();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initQuizPage, { once: true });
} else {
  initQuizPage();
}
