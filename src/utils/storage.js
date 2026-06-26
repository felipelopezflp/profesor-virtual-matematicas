const KEYS = {
  usedQuestions: "pv_certamen3_used_questions",
  evaluations: "pv_certamen3_evaluations",
  scores: "pv_certamen3_scores",
  errors: "pv_certamen3_errors",
  weakTopics: "pv_certamen3_weak_topics"
};

const memoryStorage = new Map();

export function safeParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function canUseStorage() {
  return typeof localStorage !== "undefined";
}

function read(key, fallback) {
  const raw = canUseStorage() ? localStorage.getItem(key) : memoryStorage.get(key);
  const parsed = safeParse(raw, fallback);
  return parsed == null ? fallback : parsed;
}

function write(key, value) {
  if (!canUseStorage()) {
    memoryStorage.set(key, JSON.stringify(value));
    return true;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function normalizeQuestionContent(question) {
  return String(question?.question || question || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replaceAll("−", "-")
    .replaceAll("·", "*");
}

export function getUsedQuestions() {
  return Array.isArray(read(KEYS.usedQuestions, [])) ? read(KEYS.usedQuestions, []) : [];
}

export function isQuestionRepeated(question) {
  const fingerprint = question.fingerprint || normalizeQuestionContent(question);
  return getUsedQuestions().some((item) => item.id === question.id || item.fingerprint === fingerprint || normalizeQuestionContent(item) === fingerprint);
}

export function saveUsedQuestion(question) {
  const used = getUsedQuestions();
  if (!isQuestionRepeated(question)) {
    used.push({
      id: question.id,
      topic: question.topic,
      question: question.question,
      fingerprint: question.fingerprint || normalizeQuestionContent(question),
      date: new Date().toISOString()
    });
    write(KEYS.usedQuestions, used.slice(-1200));
  }
}

export function rememberQuestions(questions) {
  questions.forEach(saveUsedQuestion);
}

export function resetUsedQuestions() {
  write(KEYS.usedQuestions, []);
}

export function getEvaluationHistory() {
  return Array.isArray(read(KEYS.evaluations, [])) ? read(KEYS.evaluations, []) : [];
}

export function getEvaluations() {
  return getEvaluationHistory();
}

export function saveEvaluationResult(result) {
  const evaluations = getEvaluationHistory();
  evaluations.unshift(result);
  write(KEYS.evaluations, evaluations.slice(0, 80));
}

export function getScores() {
  return Array.isArray(read(KEYS.scores, [])) ? read(KEYS.scores, []) : [];
}

export function saveScore(score) {
  const scores = getScores();
  scores.unshift(score);
  write(KEYS.scores, scores.slice(0, 150));
}

export function getErrors() {
  return Array.isArray(read(KEYS.errors, [])) ? read(KEYS.errors, []) : [];
}

export function getWeakTopics() {
  const value = read(KEYS.weakTopics, {});
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function saveWrongAnswer(error) {
  const errors = getErrors();
  errors.unshift(error);
  write(KEYS.errors, errors.slice(0, 150));

  const weakTopics = getWeakTopics();
  weakTopics[error.topic] = (weakTopics[error.topic] || 0) + 1;
  write(KEYS.weakTopics, weakTopics);
}

export function clearAllStorage() {
  Object.values(KEYS).forEach((key) => {
    if (canUseStorage()) localStorage.removeItem(key);
    else memoryStorage.delete(key);
  });
}

export function exportData() {
  const data = {};
  Object.entries(KEYS).forEach(([name, key]) => {
    data[name] = read(key, name === "weakTopics" ? {} : []);
  });
  return JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), data }, null, 2);
}

export function importData(json) {
  const parsed = typeof json === "string" ? safeParse(json, null) : json;
  if (!parsed || typeof parsed !== "object") return { ok: false, message: "El archivo no tiene un formato válido." };
  const data = parsed.data || parsed;
  write(KEYS.usedQuestions, Array.isArray(data.usedQuestions) ? data.usedQuestions : []);
  write(KEYS.evaluations, Array.isArray(data.evaluations) ? data.evaluations : []);
  write(KEYS.scores, Array.isArray(data.scores) ? data.scores : []);
  write(KEYS.errors, Array.isArray(data.errors) ? data.errors : []);
  write(KEYS.weakTopics, data.weakTopics && typeof data.weakTopics === "object" ? data.weakTopics : {});
  return { ok: true, message: "Progreso importado correctamente." };
}
