import { generateMixedEvaluation } from "../src/utils/questionGenerator.js";
import { validateAnswer } from "../src/utils/answerValidator.js";
import { runSelfTests } from "../src/utils/selfTest.js";

if (!globalThis.localStorage) {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key)
  };
}

const evaluation = generateMixedEvaluation("medio", 5, "mixed");
const ids = new Set(evaluation.map((question) => question.id));

if (evaluation.length !== 5) throw new Error("No se generaron 5 preguntas.");
if (ids.size !== evaluation.length) throw new Error("La evaluacion contiene preguntas repetidas por id.");

const checks = [
  validateAnswer("x = 3", { topic: "Ecuaciones de primer grado", correctAnswer: "3", acceptedAnswers: [] }).correct,
  validateAnswer("6/2", { topic: "Ecuaciones de primer grado", correctAnswer: "3", acceptedAnswers: [] }).correct,
  validateAnswer("x1 = -4, x2 = 2", { topic: "Ecuaciones de segundo grado", correctAnswer: "2, -4", acceptedAnswers: [] }).correct,
  validateAnswer("6.43", { topic: "Ecuaciones fraccionarias de primer grado", correctAnswer: "45/7", acceptedAnswers: [] }).correct
];

if (checks.some((item) => !item)) throw new Error("Fallo una validacion de respuesta.");

const selfTests = runSelfTests();
if (selfTests.failed) throw new Error("Fallaron pruebas internas.");

console.log("Build check OK");
