import { Header } from "./components/Header.jsx";
import { StudyPanel } from "./components/StudyPanel.jsx";
import { SolverPanel } from "./components/SolverPanel.jsx";
import { EvaluationPanel } from "./components/EvaluationPanel.jsx";
import { ReinforcementPanel } from "./components/ReinforcementPanel.jsx";
import { HistoryPanel } from "./components/HistoryPanel.jsx";
import { StatsPanel } from "./components/StatsPanel.jsx";
import { ExerciseBankPanel } from "./components/ExerciseBankPanel.jsx";
import { topics, topicIdsByName, topicNames } from "./utils/mathSteps.js";
import { generateAppliedQuestion, generateGuidedChallengeEvaluation, generateMixedEvaluation, generateQuestion } from "./utils/questionGenerator.js";
import { validateAnswer } from "./utils/answerValidator.js";
import { solveSimpleExercise } from "./utils/mathParser.js";
import { runSelfTests } from "./utils/selfTest.js";
import { buildFeedbackMessage } from "./utils/feedback.js";
import { normalizeMathInput, normalizePlainAnswer } from "./utils/mathInputNormalizer.js";
import {
  clearAllStorage,
  exportData,
  getErrors,
  getEvaluations,
  importData,
  rememberQuestions,
  resetUsedQuestions,
  saveEvaluationResult,
  saveScore,
  saveWrongAnswer
} from "./utils/storage.js";

const app = document.querySelector("#app");

const state = {
  view: "home",
  solverQuestion: null,
  solverFeedback: null,
  customSolve: null,
  evaluation: emptyEvaluation(),
  lastError: null,
  practiceFeedback: {},
  historyDetailIndex: null,
  selfTestResult: null,
  bank: { topic: "mixed", difficulty: "medio", type: "todos", questions: [] },
  message: ""
};

function emptyEvaluation() {
  return {
    config: { topic: "mixed", difficulty: "medio", amount: 5 },
    questions: [],
    currentIndex: 0,
    answers: {},
    showHint: false,
    finished: false,
    score: 0,
    total: 0,
    percent: 0,
    weakestTopic: "",
    recommendation: ""
  };
}

function home() {
  return `
    <section class="hero page-section">
      <div class="hero-copy">
        <p class="eyebrow">Aplicación de estudio, práctica y evaluación</p>
        <h2>Profesor Virtual de Matemáticas - Certamen III</h2>
        <p>Estudia contenidos, resuelve ejercicios con corrección inmediata, crea evaluaciones nuevas, revisa estadísticas y recibe refuerzo automático cuando fallas.</p>
        <div class="hero-actions">
          <button class="primary-button" data-view="study">Estudiar materia</button>
          <button class="secondary-button" data-view="evaluation">Crear evaluación</button>
          <button class="secondary-button" data-view="challenge">Entrenamiento exigente</button>
        </div>
      </div>
      <div class="quick-cards responsive-grid">
        <article class="card action-card"><h3>Estudiar materia</h3><p>Repasa conceptos, reglas, ejemplos y errores comunes.</p><button class="secondary-button" data-view="study">Abrir biblioteca</button></article>
        <article class="card action-card"><h3>Crear evaluación</h3><p>Practica pregunta por pregunta con corrección inmediata.</p><button class="primary-button" data-view="evaluation">Crear evaluación</button></article>
        <article class="card action-card"><h3>Entrenamiento exigente</h3><p>70% problemas aplicados y 30% ejercicios tecnicos para practicar con contexto.</p><button class="primary-button" data-view="challenge">Entrenar</button></article>
        <article class="card action-card"><h3>Resolver ejercicio</h3><p>Escribe ejercicios simples y revisa el procedimiento recomendado.</p><button class="secondary-button" data-view="solve">Resolver</button></article>
        <article class="card action-card"><h3>Ver estadísticas</h3><p>Consulta tu avance, temas fuertes y temas por reforzar.</p><button class="secondary-button" data-view="stats">Ver avance</button></article>
      </div>
      <article class="card how-card">
        <h3>Cómo funciona</h3>
        <ol>
          <li>Estudia la unidad.</li>
          <li>Practica con ejercicios.</li>
          <li>Responde evaluaciones.</li>
          <li>Si te equivocas, refuerza con una clase corta.</li>
        </ol>
      </article>
    </section>
  `;
}

function challengeHome() {
  return `
    <section class="panel">
      <div class="section-head">
        <h2>Entrenamiento exigente guiado</h2>
        <p>Practica con una mezcla intencional: 70% problemas aplicados y 30% ejercicios tecnicos.</p>
      </div>
      <article class="card config-card">
        <div class="form-grid">
          <label>Tema foco
            <select id="challenge-topic">
              <option value="mixed">Todos los temas</option>
              ${topics.map((topic) => `<option value="${topic.id}">${topic.name}</option>`).join("")}
            </select>
          </label>
          <label>Cantidad
            <select id="challenge-amount">
              ${[5, 10, 15, 20].map((amount) => `<option value="${amount}" ${amount === 10 ? "selected" : ""}>${amount} preguntas</option>`).join("")}
            </select>
          </label>
          <button class="primary-button" id="create-guided-challenge">Crear entrenamiento</button>
        </div>
      </article>
      <div class="responsive-grid two">
        <article class="card">
          <h3>Problemas aplicados</h3>
          <p>Situaciones con contexto, lectura del enunciado y traduccion a ecuacion.</p>
        </article>
        <article class="card">
          <h3>Ejercicios tecnicos</h3>
          <p>Calculo directo para consolidar procedimientos y velocidad.</p>
        </article>
      </div>
    </section>
  `;
}

function render() {
  const evaluations = getEvaluations();
  const errors = getErrors();
  const content = {
    home: home(),
    study: StudyPanel(topics),
    solve: SolverPanel(topics, state.solverQuestion, state.solverFeedback, state.customSolve),
    evaluation: EvaluationPanel(topics, state.evaluation),
    challenge: challengeHome(),
    bank: ExerciseBankPanel(topics, state.bank),
    reinforce: ReinforcementPanel(state.lastError, state.practiceFeedback),
    history: HistoryPanel(evaluations, errors, state.historyDetailIndex),
    stats: StatsPanel(evaluations, state.selfTestResult)
  }[state.view] || home();

  app.innerHTML = `
    ${Header(state.view, Boolean(state.lastError))}
    <main class="page">
      ${state.message ? `<div class="feedback ok success-message">${state.message}</div>` : ""}
      ${content}
    </main>
  `;
}

function setMessage(message) {
  state.message = message;
  setTimeout(() => {
    state.message = "";
    render();
  }, 2500);
}

function setView(view) {
  state.view = view;
  render();
}

function topicFromQuestion(question) {
  return question.topicId || topicIdsByName[question.topic] || "linear";
}

function buildError(question, studentAnswer, result) {
  const repeatedTopicError = state.lastError?.topicId === topicFromQuestion(question);
  return {
    date: new Date().toISOString(),
    topic: question.topic,
    topicId: topicFromQuestion(question),
    subtopic: question.difficulty,
    difficulty: question.difficulty,
    questionKind: question.questionKind || "ejercicio",
    question: question.question,
    studentAnswer,
    correctAnswer: question.correctAnswer,
    steps: question.steps,
    stepsShort: question.stepsShort,
    stepsDetailed: question.stepsDetailed,
    reinforcement: question.reinforcement,
    errorType: result.errorType,
    feedback: result.feedback,
    needsReinforcement: repeatedTopicError
  };
}

function createEvaluation(topic, difficulty, amount) {
  try {
    const questions = generateMixedEvaluation(difficulty, amount, topic);
    rememberQuestions(questions);
    state.evaluation = { ...emptyEvaluation(), config: { topic, difficulty, amount }, questions, total: questions.length };
    state.view = "evaluation";
  } catch (error) {
    setMessage(`No se pudo crear la evaluación: ${error.message}`);
  }
  render();
}

function getAnswerMode(prefix) {
  return document.querySelector(`#${prefix}-answer-mode`)?.value || "simple";
}

function getActiveAnswerElement(prefix) {
  const mode = getAnswerMode(prefix);
  if (mode === "math") {
    const fallback = document.querySelector(`#${prefix}-answer-math-fallback`);
    const mathField = document.querySelector(`#${prefix}-answer-math`);
    if (fallback?.value?.trim()) return fallback;
    return mathField || fallback;
  }
  return document.querySelector(`#${prefix}-answer-simple`);
}

function readMathFieldValue(element) {
  if (!element) return "";
  return element.value || element.getAttribute?.("value") || element.textContent || "";
}

function syncAnswerInput(prefix) {
  const hidden = document.querySelector(`#${prefix}-answer`);
  if (!hidden) return "";
  const mode = getAnswerMode(prefix);
  const simple = document.querySelector(`#${prefix}-answer-simple`);
  const mathField = document.querySelector(`#${prefix}-answer-math`);
  const fallback = document.querySelector(`#${prefix}-answer-math-fallback`);
  const raw = mode === "math" ? (fallback?.value?.trim() ? fallback.value : readMathFieldValue(mathField)) : (simple?.value || "");
  const normalized = mode === "math" ? normalizeMathInput(raw) : normalizePlainAnswer(raw);
  hidden.value = normalized;
  const preview = document.querySelector(`#${prefix}-answer-preview`);
  if (preview) {
    const target = preview.querySelector("strong");
    if (target) target.textContent = normalized;
    preview.hidden = !normalized;
  }
  return normalized;
}

function setAnswerMode(prefix, mode) {
  const root = document.querySelector(`[data-answer-prefix="${prefix}"]`);
  const hidden = document.querySelector(`#${prefix}-answer-mode`);
  const simplePanel = document.querySelector(`#${prefix}-simple-panel`);
  const mathPanel = document.querySelector(`#${prefix}-math-panel`);
  if (hidden) hidden.value = mode;
  simplePanel.hidden = mode !== "simple";
  mathPanel.hidden = mode !== "math";
  root?.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.answerMode === mode);
  });
  const active = getActiveAnswerElement(prefix);
  active?.focus?.();
  syncAnswerInput(prefix);
}

function insertTextAtCursor(element, text) {
  if (!element) return;
  if (typeof element.setRangeText === "function") {
    const start = element.selectionStart ?? element.value.length;
    const end = element.selectionEnd ?? element.value.length;
    element.setRangeText(text, start, end, "end");
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.focus();
    return;
  }
  element.value = `${element.value || ""}${text}`;
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.focus?.();
}

function insertAnswerToken(prefix, token) {
  const mode = getAnswerMode(prefix);
  const active = getActiveAnswerElement(prefix);
  const insert = mode === "math" ? token : token.replace(/\\frac\{\}\{\}/g, "()/()").replace(/\\sqrt\{\}/g, "sqrt()");
  if (mode === "math" && active?.tagName?.toLowerCase() === "math-field" && typeof active.executeCommand === "function") {
    active.executeCommand(["insert", insert]);
    active.dispatchEvent(new Event("input", { bubbles: true }));
  } else {
    insertTextAtCursor(active, insert);
  }
  syncAnswerInput(prefix);
}

function runAnswerKeyAction(prefix, action) {
  const active = getActiveAnswerElement(prefix);
  if (action === "submit") {
    document.querySelector(prefix === "evaluation" ? "#answer-current" : "#check-solver")?.click();
    return;
  }
  if (action === "clear") {
    ["simple", "math", "math-fallback"].forEach((suffix) => {
      const field = document.querySelector(`#${prefix}-answer-${suffix}`);
      if (field) field.value = "";
    });
    const mathField = document.querySelector(`#${prefix}-answer-math`);
    if (mathField) mathField.textContent = "";
    syncAnswerInput(prefix);
    getActiveAnswerElement(prefix)?.focus?.();
    return;
  }
  if (action === "backspace" && active) {
    if (typeof active.setRangeText === "function") {
      const start = active.selectionStart ?? active.value.length;
      const end = active.selectionEnd ?? active.value.length;
      if (start !== end) active.setRangeText("", start, end, "end");
      else if (start > 0) active.setRangeText("", start - 1, start, "end");
      active.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      active.value = String(active.value || "").slice(0, -1);
      active.dispatchEvent(new Event("input", { bubbles: true }));
    }
    active.focus?.();
    syncAnswerInput(prefix);
  }
}

function createGuidedChallenge(amount = 10, focusTopic = "mixed") {
  try {
    const questions = generateGuidedChallengeEvaluation({ amount, focusTopic, difficulty: "dificil" });
    rememberQuestions(questions);
    state.evaluation = {
      ...emptyEvaluation(),
      config: { topic: focusTopic, difficulty: "dificil", amount, mode: "guidedChallenge" },
      questions,
      total: questions.length
    };
    state.view = "evaluation";
  } catch (error) {
    setMessage(`No se pudo crear el entrenamiento: ${error.message}`);
  }
  render();
}

function answerCurrentEvaluation() {
  const current = state.evaluation.questions[state.evaluation.currentIndex];
  if (!current || state.evaluation.answers[current.id]) return;
  const studentAnswer = syncAnswerInput("evaluation") || document.querySelector("#evaluation-answer")?.value || "";
  const result = validateAnswer(studentAnswer, current);
  const answer = {
    questionId: current.id,
    studentAnswer,
    correctAnswer: current.correctAnswer,
    correct: result.correct,
    feedback: buildFeedbackMessage({ isCorrect: result.correct, explanation: result.feedback }),
    errorType: result.errorType,
    questionKind: current.questionKind || "ejercicio"
  };
  state.evaluation.answers[current.id] = answer;
  if (!result.correct) {
    const error = buildError(current, studentAnswer, result);
    saveWrongAnswer(error);
    state.lastError = error;
  }
  render();
}

function finishEvaluation() {
  const questions = state.evaluation.questions;
  if (!questions.length) return;
  let score = 0;
  const topicErrors = {};
  const details = questions.map((question) => {
    let answer = state.evaluation.answers[question.id];
    if (!answer) {
      const result = validateAnswer("", question);
      answer = { questionId: question.id, studentAnswer: "", correctAnswer: question.correctAnswer, correct: false, feedback: buildFeedbackMessage({ isCorrect: false, explanation: result.feedback }), errorType: result.errorType, questionKind: question.questionKind || "ejercicio" };
      state.evaluation.answers[question.id] = answer;
      const error = buildError(question, "", result);
      saveWrongAnswer(error);
      if (!state.lastError) state.lastError = error;
    }
    if (answer.correct) score += 1;
    if (!answer.correct) topicErrors[question.topic] = (topicErrors[question.topic] || 0) + 1;
    return {
      ...answer,
      question: question.question,
      topic: question.topic,
      difficulty: question.difficulty,
      questionKind: question.questionKind || answer.questionKind || "ejercicio",
      needsReinforcement: !answer.correct && state.lastError?.topicId === topicFromQuestion(question),
      steps: question.steps,
      stepsShort: question.stepsShort,
      stepsDetailed: question.stepsDetailed
    };
  });
  const total = questions.length;
  const percent = Math.round((score / total) * 100);
  const weakestTopic = Object.entries(topicErrors).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  const recommendation = weakestTopic ? `Refuerza ${weakestTopic} antes de la próxima evaluación.` : "Excelente: sigue practicando para mantener el nivel.";
  const { topic, difficulty, mode } = state.evaluation.config;
  const saved = {
    date: new Date().toISOString(),
    topic,
    topicLabel: topic === "mixed" ? "Todos los temas" : topicNames[topic],
    difficulty,
    mode,
    score,
    total,
    percent,
    weakestTopic,
    recommendation,
    details
  };
  saveEvaluationResult(saved);
  saveScore({ date: saved.date, score, total, difficulty });
  state.evaluation = { ...state.evaluation, finished: true, score, total, percent, weakestTopic, recommendation };
  render();
}

function createSolverQuestion() {
  const topic = document.querySelector("#solver-topic")?.value || "linear";
  const difficulty = document.querySelector("#solver-difficulty")?.value || "medio";
  state.solverQuestion = generateQuestion(topic, difficulty);
  state.solverFeedback = null;
  render();
}

function generateBankList() {
  const topic = document.querySelector("#bank-topic")?.value || state.bank.topic;
  const difficulty = document.querySelector("#bank-difficulty")?.value || state.bank.difficulty;
  const type = document.querySelector("#bank-type")?.value || state.bank.type;
  const selectable = topic === "mixed" ? topics.map((item) => item.id) : [topic];
  const questions = [];
  const usedTemplates = new Set();
  const usedIds = new Set();

  for (let round = 0; questions.length < 20 && round < 80; round += 1) {
    const topicId = selectable[round % selectable.length];
    const makeTechnical = type === "todos" || type === "tecnico";
    const makeApplied = type === "todos" || type === "aplicado";
    const question = makeApplied && (!makeTechnical || round % 2 === 0)
      ? generateAppliedQuestion(topicId, difficulty, [...usedIds], [...usedTemplates])
      : generateQuestion(topicId, difficulty, [...usedIds]);
    if (usedIds.has(question.id) || usedTemplates.has(question.templateId)) continue;
    usedIds.add(question.id);
    usedTemplates.add(question.templateId);
    questions.push(question);
  }

  state.bank = { topic, difficulty, type, questions };
  state.view = "bank";
  render();
}

function sendBankQuestionToPractice(questionId) {
  const question = state.bank.questions.find((item) => item.id === questionId);
  if (!question) return;
  state.solverQuestion = question;
  state.solverFeedback = null;
  state.view = "solve";
  render();
}

function checkSolverAnswer() {
  if (!state.solverQuestion) return;
  const answer = syncAnswerInput("solver") || document.querySelector("#solver-answer")?.value || "";
  const result = validateAnswer(answer, state.solverQuestion);
  if (result.correct) {
    state.solverFeedback = { correct: true, message: buildFeedbackMessage({ isCorrect: true, explanation: result.feedback }) };
  } else {
    const error = buildError(state.solverQuestion, answer, result);
    saveWrongAnswer(error);
    state.lastError = error;
    state.solverFeedback = { correct: false, message: `${buildFeedbackMessage({ isCorrect: false, explanation: result.feedback })} Respuesta correcta: ${state.solverQuestion.correctAnswer}.` };
  }
  render();
}

function createReinforcementEvaluation() {
  if (!state.lastError) return;
  createEvaluation(state.lastError.topicId || topicIdsByName[state.lastError.topic] || "linear", "medio", 5);
}

function exportProgress() {
  navigator.clipboard?.writeText(exportData());
  setMessage("Progreso exportado al portapapeles.");
}

function importProgress() {
  const json = prompt("Pega aquí el JSON exportado:");
  if (!json) return;
  const result = importData(json);
  setMessage(result.message);
  render();
}

app.addEventListener("click", (event) => {
  const modeButton = event.target.closest("[data-answer-mode]");
  if (modeButton) return setAnswerMode(modeButton.dataset.prefix, modeButton.dataset.answerMode);

  const keyboardToggle = event.target.closest("[data-keyboard-toggle]");
  if (keyboardToggle) {
    const prefix = keyboardToggle.dataset.keyboardToggle;
    const keyboard = document.querySelector(`#${prefix}-keyboard`);
    if (keyboard) {
      keyboard.hidden = !keyboard.hidden;
      keyboardToggle.textContent = keyboard.hidden ? "Mostrar teclado" : "Ocultar teclado";
    }
    return;
  }

  const helpToggle = event.target.closest("[data-help-toggle]");
  if (helpToggle) {
    const panel = document.querySelector(`#${helpToggle.dataset.helpToggle}-writing-help`);
    if (panel) panel.hidden = !panel.hidden;
    return;
  }

  const helpClose = event.target.closest("[data-help-close]");
  if (helpClose) {
    const panel = document.querySelector(`#${helpClose.dataset.helpClose}-writing-help`);
    if (panel) panel.hidden = true;
    return;
  }

  const keyButton = event.target.closest(".key-button[data-insert]");
  if (keyButton) {
    const root = keyButton.closest("[data-answer-prefix]");
    if (root) return insertAnswerToken(root.dataset.answerPrefix, keyButton.dataset.insert);
  }

  const keyAction = event.target.closest("[data-key-action]");
  if (keyAction) return runAnswerKeyAction(keyAction.dataset.prefix, keyAction.dataset.keyAction);

  const viewButton = event.target.closest("[data-view]");
  if (viewButton) return setView(viewButton.dataset.view);

  if (event.target.id === "create-evaluation") {
    const topic = document.querySelector("#evaluation-topic")?.value || state.evaluation.config.topic;
    const difficulty = document.querySelector("#evaluation-difficulty")?.value || state.evaluation.config.difficulty;
    const amount = Number(document.querySelector("#evaluation-amount")?.value || state.evaluation.config.amount);
    return createEvaluation(topic, difficulty, amount);
  }
  if (event.target.id === "create-guided-challenge") {
    const topic = document.querySelector("#challenge-topic")?.value || "mixed";
    const amount = Number(document.querySelector("#challenge-amount")?.value || 10);
    return createGuidedChallenge(amount, topic);
  }
  if (event.target.id === "generate-bank-list") return generateBankList();
  if (event.target.classList.contains("send-bank-question")) return sendBankQuestionToPractice(event.target.dataset.questionId);
  if (event.target.classList.contains("practice-topic")) return createEvaluation(event.target.dataset.topic, "medio", 5);
  if (event.target.id === "answer-current") return answerCurrentEvaluation();
  if (event.target.id === "show-hint") {
    state.evaluation.showHint = true;
    return render();
  }
  if (event.target.id === "next-question") {
    state.evaluation.showHint = false;
    state.evaluation.currentIndex = Math.min(state.evaluation.currentIndex + 1, state.evaluation.questions.length - 1);
    return render();
  }
  if (event.target.id === "finish-evaluation") return finishEvaluation();
  if (event.target.id === "go-reinforce") return setView("reinforce");
  if (event.target.id === "new-solver-question") return createSolverQuestion();
  if (event.target.id === "check-solver") return checkSolverAnswer();
  if (event.target.id === "solve-custom") {
    const input = document.querySelector("#custom-exercise")?.value || "";
    state.customSolve = { input, ...solveSimpleExercise(input) };
    return render();
  }
  if (event.target.id === "retry-error") {
    if (!state.lastError) return;
    state.solverQuestion = { ...state.lastError, id: `retry-${Date.now()}`, acceptedAnswers: [state.lastError.correctAnswer], hint: "Reintenta usando los pasos de refuerzo." };
    state.view = "solve";
    return render();
  }
  if (event.target.classList.contains("check-practice")) {
    const index = event.target.dataset.index;
    const input = document.querySelector(`.practice-answer[data-index="${index}"]`)?.value || "";
    const practice = state.lastError?.reinforcement?.practice?.[index];
    const promptText = typeof practice === "string" ? practice : practice?.question || "";
    const solved = solveSimpleExercise(promptText);
    if (!input.trim()) {
      state.practiceFeedback[index] = { correct: false, message: "Escribe una respuesta antes de corregir." };
    } else if (solved.solved) {
      const result = validateAnswer(input, { topic: state.lastError.topic, correctAnswer: solved.answer, acceptedAnswers: [] });
      state.practiceFeedback[index] = { correct: result.correct, message: result.correct ? "Correcto." : `Incorrecto. Respuesta esperada: ${solved.answer}.` };
    } else {
      state.practiceFeedback[index] = { correct: true, message: "Respuesta registrada. Este ejercicio requiere revisión manual paso a paso." };
    }
    return render();
  }
  if (event.target.id === "create-reinforcement-evaluation") return createReinforcementEvaluation();
  if (event.target.classList.contains("view-history-detail")) {
    state.historyDetailIndex = Number(event.target.dataset.index);
    return render();
  }
  if (event.target.classList.contains("reinforce-history-error")) {
    state.lastError = getErrors()[Number(event.target.dataset.index)];
    return setView("reinforce");
  }
  if (event.target.id === "clear-history" && confirm("¿Borrar historial completo, puntajes, errores y preguntas usadas?")) {
    clearAllStorage();
    state.historyDetailIndex = null;
    state.lastError = null;
    return render();
  }
  if (event.target.id === "reset-used" && confirm("¿Limpiar solo las preguntas usadas?")) {
    resetUsedQuestions();
    setMessage("Preguntas usadas limpiadas.");
    return render();
  }
  if (event.target.id === "export-progress") return exportProgress();
  if (event.target.id === "import-progress") return importProgress();
  if (event.target.id === "run-self-tests") {
    state.selfTestResult = runSelfTests();
    return render();
  }
});

app.addEventListener("input", (event) => {
  const root = event.target.closest?.("[data-answer-prefix]");
  if (root) syncAnswerInput(root.dataset.answerPrefix);
});

app.addEventListener("change", (event) => {
  const root = event.target.closest?.("[data-answer-prefix]");
  if (root) syncAnswerInput(root.dataset.answerPrefix);
});

render();
