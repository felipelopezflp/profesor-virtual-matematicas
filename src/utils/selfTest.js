import { buildQuestionSignature, generateGuidedChallengeEvaluation, generateMixedEvaluation, generateQuestion } from "./questionGenerator.js";
import { validateAnswer } from "./answerValidator.js";
import { solveSimpleExercise } from "./mathParser.js";
import { buildFeedbackMessage } from "./feedback.js";
import { normalizeMathInput } from "./mathInputNormalizer.js";
import { safeParse, rememberQuestions, getUsedQuestions, saveEvaluationResult, saveWrongAnswer, getEvaluationHistory, getErrors, getWeakTopics } from "./storage.js";

function runCase(name, fn) {
  try {
    fn();
    return { name, ok: true };
  } catch (error) {
    return { name, ok: false, message: error.message };
  }
}

function expectValid(name, answer, question) {
  return runCase(name, () => {
    const result = validateAnswer(answer, question);
    if (!result.correct) throw new Error(`Rechazó una respuesta correcta: ${answer}`);
  });
}

function expectInvalid(name, answer, question) {
  return runCase(name, () => {
    const result = validateAnswer(answer, question);
    if (result.correct) throw new Error(`Aceptó una respuesta incorrecta: ${answer}`);
  });
}

function parserCase(name, input, expected) {
  return runCase(name, () => {
    const result = solveSimpleExercise(input);
    const check = validateAnswer(result.answer, { topic: "", correctAnswer: expected, acceptedAnswers: [] });
    if (!result.solved || !check.correct) throw new Error(`Esperaba ${expected}, obtuvo ${result.answer || "sin respuesta"}`);
  });
}

function assertQuestionShape(question) {
  const required = ["id", "topic", "subtopic", "difficulty", "questionKind", "question", "instruction", "correctAnswer", "stepsShort", "stepsDetailed", "hint", "explanation", "reinforcement", "fingerprint", "templateId", "problemType"];
  required.forEach((key) => {
    if (question[key] === undefined || question[key] === null || question[key] === "") throw new Error(`Pregunta sin ${key}.`);
  });
  if (!Array.isArray(question.stepsShort) || !question.stepsShort.length) throw new Error("stepsShort vacio.");
  if (!Array.isArray(question.stepsDetailed) || !question.stepsDetailed.length) throw new Error("stepsDetailed vacio.");
}

function expectNormalized(name, input, expected) {
  return runCase(name, () => {
    const result = normalizeMathInput(input);
    if (result !== expected) throw new Error(`Esperaba "${expected}", obtuvo "${result}".`);
  });
}

export function runSelfTests() {
  const fixed = [
    expectNormalized("Math input: fraccion LaTeX", "\\frac{3}{4}", "3/4"),
    expectNormalized("Math input: raiz LaTeX", "\\sqrt{17}", "sqrt(17)"),
    expectNormalized("Math input: potencia LaTeX", "x^{2}", "x^2"),
    expectNormalized("Math input: logaritmo LaTeX", "\\log(x)", "log(x)"),
    expectNormalized("Math input: formula literal LaTeX", "V=\\frac{m}{C}", "V = m/C"),
    expectNormalized("Math input: unidad mg por mL", "100 mg por mL", "100 mg/mL"),
    parserCase("Parser: 2x + 5 = 15", "2x + 5 = 15", "5"),
    parserCase("Parser: 3x - 4 = 11", "3x - 4 = 11", "5"),
    parserCase("Parser: 4(x + 2) = 20", "4(x + 2) = 20", "3"),
    parserCase("Parser: x/2 + 3 = 9", "x/2 + 3 = 9", "12"),
    parserCase("Parser: x/3 + 2/3 = 5", "x/3 + 2/3 = 5", "13"),
    parserCase("Parser: (x + 3)/2 = 7", "(x + 3)/2 = 7", "11"),
    parserCase("Parser: x² + 5x + 6 = 0", "x² + 5x + 6 = 0", "-2, -3"),
    parserCase("Parser: x² - 9 = 0", "x² - 9 = 0", "-3, 3"),
    parserCase("Parser: x² + 1 = 0", "x² + 1 = 0", "sin solución real"),
    parserCase("Parser: 2^x = 8", "2^x = 8", "3"),
    parserCase("Parser: 3^(x+1) = 27", "3^(x+1) = 27", "2"),
    parserCase("Parser: log(x) = 2", "log(x) = 2", "100"),
    expectValid("Literal: m = pt, despejar p", "p = m/t", { topic: "Ecuaciones literales", correctAnswer: "m/t", acceptedAnswers: ["p=m/t"] }),
    expectValid("Literal: v = d/t, despejar d", "d = vt", { topic: "Ecuaciones literales", correctAnswer: "v*t", acceptedAnswers: ["vt", "d=vt"] }),
    expectValid("Literal: IMC = m/h², despejar m", "m = IMC*h^2", { topic: "Ecuaciones literales", correctAnswer: "IMC*h^2", acceptedAnswers: ["IMC*h²"] }),
    expectValid("Formato: fracción equivalente", "6/2", { topic: "Ecuaciones de primer grado", correctAnswer: "3", acceptedAnswers: [] }),
    expectValid("Formato: dos soluciones con etiquetas", "x1 = -3, x2 = -4", { topic: "Ecuaciones de segundo grado", correctAnswer: "-3, -4", acceptedAnswers: [] }),
    expectValid("Formato: sin solución real", "no tiene solución real", { topic: "Ecuaciones de segundo grado", correctAnswer: "sin solución real", acceptedAnswers: [] }),
    expectValid("Clinico: unidad opcional exacta", "45 mg", { topic: "Ecuaciones de primer grado", questionKind: "problema", question: "Dosis de paciente", unit: "mg", correctAnswer: "45", acceptedAnswers: ["45 mg"] }),
    expectValid("Clinico: coma decimal", "12,5 mg", { topic: "Ecuaciones de primer grado", questionKind: "problema", question: "Dosis de paciente", unit: "mg", correctAnswer: "12.5", acceptedAnswers: ["12.5 mg"] }),
    expectValid("Clinico: mg por mL equivalente", "100 mg por mL", { topic: "Ecuaciones literales", questionKind: "problema", question: "concentracion clinica", unit: "mg/mL", correctAnswer: "100", acceptedAnswers: ["100 mg/mL"] }),
    expectValid("Clinico: porcentaje sin simbolo", "40", { topic: "Ecuaciones fraccionarias de primer grado", questionKind: "problema", question: "porcentaje administrado", unit: "%", correctAnswer: "40", acceptedAnswers: ["40%"] }),
    expectValid("Clinico: aceptar redondeo indicado", "100.004 mg", { topic: "Ecuaciones de primer grado", questionKind: "problema", question: "Redondea la dosis de paciente", unit: "mg", correctAnswer: "100", acceptedAnswers: ["100 mg"] }),
    expectValid("Clinico: 1/6 quedan 36 exacto con coma", "43,2 mL", { topic: "Ecuaciones fraccionarias de primer grado", questionKind: "problema", question: "De una solucion preparada se utiliza 1/6 y quedan 36 mL.", unit: "mL", correctAnswer: "43.2", acceptedAnswers: ["43.2 mL", "43,2 mL", "43.2 litros", "43,2 litros"] }),
    expectValid("Clinico: 1/6 quedan 36 exacto con punto", "43.2", { topic: "Ecuaciones fraccionarias de primer grado", questionKind: "problema", question: "De una solucion preparada se utiliza 1/6 y quedan 36 mL.", unit: "mL", correctAnswer: "43.2", acceptedAnswers: ["43.2 mL", "43,2 mL"] }),
    expectValid("Literal volumen: nombre completo", "volumen = masa / concentracion", { topic: "Ecuaciones literales", correctAnswer: "masa/concentracion", acceptedAnswers: ["volumen=masa/concentracion", "volumen=masa/C", "V=m/C"] }),
    expectValid("Literal volumen: V masa C", "V = masa / C", { topic: "Ecuaciones literales", correctAnswer: "masa/concentracion", acceptedAnswers: ["volumen=masa/concentracion", "volumen=masa/C", "V=m/C"] }),
    expectValid("Literal volumen: V m C", "V = m / C", { topic: "Ecuaciones literales", correctAnswer: "masa/concentracion", acceptedAnswers: ["volumen=masa/concentracion", "volumen=masa/C", "V=m/C"] }),
    expectValid("Clinico: 45 mg exacto", "45", { topic: "Ecuaciones fraccionarias de primer grado", questionKind: "problema", question: "Una dosis diaria de 180 mg se divide en 4 tomas iguales.", unit: "mg", correctAnswer: "45", acceptedAnswers: ["45 mg"] }),
    expectValid("Clinico: dosis restante horas", "t = 2", { topic: "Ecuaciones exponenciales y logarítmicas", questionKind: "problema", question: "Una dosis inicial de 200 mg se reduce a la mitad cada hora hasta quedar 50 mg.", unit: "horas", correctAnswer: "2", acceptedAnswers: ["2 horas", "2 h"] }),
    expectValid("Literal largo variante 1", "a = (-2tm + 2t^2 + 5m + 1) / (6t + 5)", { topic: "Ecuaciones literales", correctAnswer: "(-2tm+2t^2+5m+1)/(6t+5)", acceptedAnswers: [] }),
    expectValid("Literal largo variante 2", "a = (5m - 2tm + 2t^2 + 1) / (6t + 5)", { topic: "Ecuaciones literales", correctAnswer: "(-2tm+2t^2+5m+1)/(6t+5)", acceptedAnswers: [] }),
    expectValid("Literal largo variante 3", "a = (2t^2 - 2tm + 5m + 1) / (6t + 5)", { topic: "Ecuaciones literales", correctAnswer: "(-2tm+2t^2+5m+1)/(6t+5)", acceptedAnswers: [] }),
    expectValid("Math visual: cuadratica con raiz", normalizeMathInput("x=\\frac{3+\\sqrt{17}}{4}"), { topic: "Ecuaciones de segundo grado", correctAnswer: "(3+sqrt(17))/4", acceptedAnswers: ["x=(3+sqrt(17))/4"] }),
    expectValid("Math visual: volumen literal", normalizeMathInput("V=\\frac{m}{C}"), { topic: "Ecuaciones literales", correctAnswer: "m/C", acceptedAnswers: ["V=m/C", "volumen=masa/concentracion"] }),
    expectValid("Math visual: literal largo", normalizeMathInput("a=\\frac{-2tm+2t^{2}+5m+1}{6t+5}"), { topic: "Ecuaciones literales", correctAnswer: "(-2tm+2t^2+5m+1)/(6t+5)", acceptedAnswers: [] }),
    expectInvalid("No aceptar respuesta lineal mala", "4", { topic: "Ecuaciones de primer grado", correctAnswer: "5", acceptedAnswers: [] }),
    expectInvalid("No aceptar una sola raíz", "-3", { topic: "Ecuaciones de segundo grado", correctAnswer: "-3, -4", acceptedAnswers: [] }),
    expectInvalid("No aceptar literal equivocada", "m*t", { topic: "Ecuaciones literales", correctAnswer: "m/t", acceptedAnswers: [] }),
    expectInvalid("Clinico: no aceptar aproximacion no pedida", "99.99 mg", { topic: "Ecuaciones de primer grado", questionKind: "problema", question: "Dosis de paciente", unit: "mg", correctAnswer: "100", acceptedAnswers: ["100 mg"] }),
    expectInvalid("Clinico: no aceptar 43 redondeado sin pedir", "43", { topic: "Ecuaciones fraccionarias de primer grado", questionKind: "problema", question: "De una solucion preparada se utiliza 1/6 y quedan 36 mL.", unit: "mL", correctAnswer: "43.2", acceptedAnswers: ["43.2 mL", "43,2 mL"] }),
    expectInvalid("Clinico: no aceptar unidad incorrecta", "45 mL", { topic: "Ecuaciones de primer grado", questionKind: "problema", question: "Dosis de paciente", unit: "mg", correctAnswer: "45", acceptedAnswers: ["45 mg"] }),
    expectInvalid("Clinico: no aceptar mg en vez de mg/mL", "100 mg", { topic: "Ecuaciones literales", questionKind: "problema", question: "concentracion clinica", unit: "mg/mL", correctAnswer: "100", acceptedAnswers: ["100 mg/mL"] })
  ];

  const generated = [
    runCase("Feedback: sin prefijos duplicados", () => {
      const message = buildFeedbackMessage({ isCorrect: false, explanation: "Aun no esta correcto. Buen intento. Revisa la operación numérica final." });
      const matches = message.match(/Aun no esta correcto|Aún no está correcto|Buen intento/gi) || [];
      if (matches.filter((item) => item.toLowerCase().includes("buen intento")).length !== 1) throw new Error("Buen intento duplicado.");
      if (/Aun no esta correcto|Aún no está correcto/i.test(message)) throw new Error("Prefijo incorrecto presente.");
    }),
    runCase("Generador: nivel BASE en todos los temas", () => {
      ["linear", "fractional", "literal", "quadratic", "exponential"].forEach((topic) => {
        const question = generateQuestion(topic, "base");
        assertQuestionShape(question);
        if (question.difficulty !== "base") throw new Error(`No genero base para ${topic}.`);
      });
    }),
    runCase("Generador: nivel MEDIO en todos los temas", () => {
      ["linear", "fractional", "literal", "quadratic", "exponential"].forEach((topic) => {
        const question = generateQuestion(topic, "medio");
        assertQuestionShape(question);
        if (question.difficulty !== "medio") throw new Error(`No genero medio para ${topic}.`);
      });
    }),
    runCase("Generador: nivel DIFICIL en todos los temas", () => {
      ["linear", "fractional", "literal", "quadratic", "exponential"].forEach((topic) => {
        const question = generateQuestion(topic, "dificil");
        assertQuestionShape(question);
        if (question.difficulty !== "dificil") throw new Error(`No genero dificil para ${topic}.`);
      });
    }),
    runCase("Generador: primer grado medio 5", () => {
      const questions = generateMixedEvaluation("medio", 5, "linear");
      if (questions.length !== 5) throw new Error("No generó 5 preguntas.");
      questions.forEach((question) => {
        assertQuestionShape(question);
      });
    }),
    runCase("Generador: segundo grado difícil 5", () => {
      const questions = generateMixedEvaluation("dificil", 5, "quadratic");
      if (questions.length !== 5) throw new Error("No generó 5 preguntas.");
    }),
    runCase("Entrenamiento guiado 10: proporcion 70/30", () => {
      const questions = generateGuidedChallengeEvaluation({ amount: 10, focusTopic: "mixed" });
      const problems = questions.filter((question) => question.questionKind === "problema").length;
      const exercises = questions.filter((question) => question.questionKind === "ejercicio").length;
      if (questions.length !== 10) throw new Error("No genero 10 preguntas.");
      if (problems !== 7 || exercises !== 3) throw new Error(`Esperaba 7 problemas y 3 ejercicios, obtuvo ${problems}/${exercises}.`);
      const fingerprints = new Set(questions.map((question) => question.fingerprint || question.id));
      if (fingerprints.size !== questions.length) throw new Error("Hay preguntas repetidas en el entrenamiento.");
      questions.forEach(assertQuestionShape);
    }),
    runCase("Entrenamiento guiado 20: proporcion 70/30", () => {
      const questions = generateGuidedChallengeEvaluation({ amount: 20, focusTopic: "linear" });
      const problems = questions.filter((question) => question.questionKind === "problema").length;
      const exercises = questions.filter((question) => question.questionKind === "ejercicio").length;
      if (questions.length !== 20) throw new Error("No genero 20 preguntas.");
      if (problems !== 14 || exercises !== 6) throw new Error(`Esperaba 14 problemas y 6 ejercicios, obtuvo ${problems}/${exercises}.`);
      questions.forEach((question) => {
        assertQuestionShape(question);
      });
      const templateIds = new Set(questions.map((question) => question.templateId));
      if (templateIds.size < 12) throw new Error("El entrenamiento repite demasiadas plantillas.");
    }),
    runCase("anti-repetición por firma en evaluación", () => {
      const questions = generateMixedEvaluation("medio", 15, "mixed");
      const signatures = new Set(questions.map(buildQuestionSignature));
      if (signatures.size !== questions.length) throw new Error("Hay firmas repetidas en la evaluación.");
    }),
    runCase("storage safeParse", () => {
      const parsed = safeParse("{mal json", []);
      if (!Array.isArray(parsed)) throw new Error("safeParse no recuperó fallback.");
    }),
    runCase("anti-repetición básica", () => {
      const questions = generateMixedEvaluation("medio", 2, "linear");
      rememberQuestions(questions);
      if (getUsedQuestions().length < 2) throw new Error("No guardó preguntas usadas.");
    }),
    runCase("simulación de evaluación completa", () => {
      const questions = generateMixedEvaluation("medio", 10, "mixed");
      const details = questions.map((question, index) => ({
        questionId: question.id,
        question: question.question,
        correctAnswer: question.correctAnswer,
        studentAnswer: index % 2 === 0 ? question.correctAnswer : "respuesta incorrecta",
        correct: index % 2 === 0,
        topic: question.topic,
        questionKind: question.questionKind || "ejercicio",
        steps: question.steps
      }));
      const score = details.filter((item) => item.correct).length;
      saveEvaluationResult({ date: new Date().toISOString(), topic: "mixed", topicLabel: "Todos los temas", difficulty: "medio", score, total: 10, details });
      details.filter((item) => !item.correct).forEach((item) => saveWrongAnswer({ topic: item.topic, question: item.question, studentAnswer: item.studentAnswer, correctAnswer: item.correctAnswer }));
      if (!getEvaluationHistory().length) throw new Error("No guardó historial.");
      if (!getErrors().length) throw new Error("No guardó errores.");
      if (!Object.keys(getWeakTopics()).length) throw new Error("No actualizó temas débiles.");
      if (score !== 5) throw new Error("Puntaje simulado incorrecto.");
    })
  ];

  const details = [...fixed, ...generated];
  const passed = details.filter((item) => item.ok).length;
  return { total: details.length, passed, failed: details.length - passed, details };
}
