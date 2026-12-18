let allQuestions = [];
let activeQuestions = [];
let currentIndex = 0;
let score = 0;
let answered = false;

const categoryFilter = document.getElementById("categoryFilter");
const sourceFilter = document.getElementById("sourceFilter");
const startBtn = document.getElementById("startBtn");
const quizArea = document.getElementById("quizArea");
const resultArea = document.getElementById("resultArea");
const progressText = document.getElementById("progressText");
const scoreText = document.getElementById("scoreText");
const progressFill = document.getElementById("progressFill");
const tagCategory = document.getElementById("tagCategory");
const tagSource = document.getElementById("tagSource");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const feedbackBox = document.getElementById("feedbackBox");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackExplanation = document.getElementById("feedbackExplanation");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const finalScore = document.getElementById("finalScore");
const finalPercent = document.getElementById("finalPercent");

async function init() {
  const res = await fetch("/api/questions");
  allQuestions = await res.json();

  const categories = [...new Set(allQuestions.map(q => q.category))];
  categories.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    categoryFilter.appendChild(opt);
  });

  const sources = [...new Set(allQuestions.map(q => q.source))];
  sources.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    sourceFilter.appendChild(opt);
  });
}

function startQuiz() {
  const cat = categoryFilter.value;
  const src = sourceFilter.value;
  activeQuestions = allQuestions.filter(q =>
    (cat === "ALL" || q.category === cat) &&
    (src === "ALL" || q.source === src)
  );
  if (!activeQuestions.length) return;

  currentIndex = 0;
  score = 0;
  resultArea.classList.add("hidden");
  quizArea.classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  const q = activeQuestions[currentIndex];
  progressText.textContent = `سؤال ${currentIndex + 1} من ${activeQuestions.length}`;
  scoreText.textContent = `الدرجة: ${score}`;
  progressFill.style.width = `${((currentIndex + 1) / activeQuestions.length) * 100}%`;

  tagCategory.textContent = q.category;
  tagSource.textContent = q.source;
  questionText.textContent = q.question;

  optionsContainer.innerHTML = "";
  q.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = optText;
    btn.addEventListener("click", () => selectOption(idx, btn));
    optionsContainer.appendChild(btn);
  });

  feedbackBox.classList.add("hidden");
  feedbackBox.classList.remove("ok", "err");
  nextBtn.classList.add("hidden");
}

function selectOption(selectedIdx, selectedBtn) {
  if (answered) return;
  answered = true;
  const q = activeQuestions[currentIndex];
  const buttons = optionsContainer.querySelectorAll(".option-btn");
  buttons.forEach(b => (b.disabled = true));

  const isCorrect = selectedIdx === q.answer;
  if (isCorrect) {
    score++;
    selectedBtn.classList.add("correct");
    feedbackBox.classList.add("ok");
    feedbackTitle.textContent = "إجابة صحيحة! أحسنت.";
  } else {
    selectedBtn.classList.add("wrong");
    if (buttons[q.answer]) buttons[q.answer].classList.add("correct");
    feedbackBox.classList.add("err");
    feedbackTitle.textContent = `إجابة خاطئة. الصواب: ${q.options[q.answer]}`;
  }
  feedbackExplanation.textContent = q.explanation || "";
  feedbackBox.classList.remove("hidden");
  scoreText.textContent = `الدرجة: ${score}`;
  nextBtn.textContent = currentIndex === activeQuestions.length - 1 ? "عرض النتيجة" : "السؤال التالي";
  nextBtn.classList.remove("hidden");
}

function nextQuestion() {
  if (currentIndex < activeQuestions.length - 1) {
    currentIndex++;
    renderQuestion();
  } else {
    quizArea.classList.add("hidden");
    resultArea.classList.remove("hidden");
    finalScore.textContent = `نتيجتك: ${score} من ${activeQuestions.length}`;
    const pct = Math.round((score / activeQuestions.length) * 100);
    finalPercent.textContent = `النسبة المئوية: ${pct}%`;
  }
}

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", nextQuestion);
restartBtn.addEventListener("click", startQuiz);
playAgainBtn.addEventListener("click", startQuiz);

init();
