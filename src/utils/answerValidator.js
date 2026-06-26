const feedbackByType = {
  arithmetic_error: "Revisa la operación numérica final. La idea parece cercana, pero el cálculo no coincide.",
  sign_error: "Revisa el cambio de signo al pasar términos de un lado al otro.",
  denominator_error: "Parece que no multiplicaste todos los términos por el m.c.m. o perdiste un denominador.",
  coefficient_error: "Revisa los coeficientes a, b y c antes de aplicar la fórmula o factorizar.",
  discriminant_error: "Revisa el cálculo del discriminante: b^2 - 4ac.",
  formula_error: "Revisa la fórmula general y el denominador 2a.",
  literal_isolation_error: "Revisa si la variable pedida quedó completamente aislada.",
  incomplete_answer: "La ecuación tiene más de una solución y falta ingresar una.",
  no_real_solution_error: "La ecuación no tiene solución real, pero se ingresó una respuesta real.",
  format_error: "No pude reconocer el formato de la respuesta. Usa enteros, decimales, fracciones o soluciones separadas por coma.",
  unknown: "No se pudo identificar el error exacto. Compara tu desarrollo con los pasos."
};

function stripVariableLabels(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/x\s*\d*\s*=/gi, "")
    .replace(/y\s*\d*\s*=/gi, "")
    .replace(/tf\s*=/gi, "")
    .replace(/imc\s*=/gi, "")
    .replace(/[a-z]\s*=/gi, "");
}

function cleanAnswer(value) {
  return stripVariableLabels(value)
    .replace(/\s+/g, "")
    .replace(/[{}[\]]/g, "")
    .replaceAll("−", "-")
    .replaceAll("·", "*")
    .replaceAll("÷", "/");
}

function parseNumeric(value) {
  const text = cleanAnswer(value).replace(",", ".");
  if (/^-?\d+\/-?\d+$/.test(text)) {
    const [n, d] = text.split("/").map(Number);
    return d === 0 ? null : n / d;
  }
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  return null;
}

const clinicalUnits = ["mg/ml", "mg", "ml/h", "ml", "%", "horas", "hora", "h", "kg", "m2", "m^2", "m²", "cm", "l"];

function normalizeUnit(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/µ/g, "u")
    .replace(/²/g, "2")
    .replace(/\s+por\s+/g, "/")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, "")
    .replace(/^mgs$/g, "mg")
    .replace(/^mls$/g, "ml")
    .replace(/^mL$/g, "ml")
    .replace(/^hrs?$/g, "h")
    .replace(/^hora(s)?$/g, "horas")
    .replace(/^m\^2$/g, "m2");
}

function normalizeClinicalText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/,/g, ".")
    .replace(/mililitros?/g, "ml")
    .replace(/miligramo(s)?/g, "mg")
    .replace(/por\s+mililitro/g, "por ml")
    .replace(/por\s+hora/g, "/h")
    .replace(/mg\s*por\s*ml/g, "mg/ml")
    .replace(/ml\s*por\s*h(ora)?s?/g, "ml/h")
    .replace(/m\^2|m²/g, "m2")
    .replace(/=/g, " ")
    .trim();
}

function extractClinicalParts(value) {
  return normalizeClinicalText(value)
    .split(/[;,]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/(-?\d+(?:\.\d+)?(?:\/-?\d+(?:\.\d+)?)?)\s*([a-z%/0-9^²]+(?:\s+por\s+[a-z/0-9^²]+)?)?/i);
      if (!match) return null;
      const numeric = parseNumeric(match[1]);
      const unit = normalizeUnit(match[2] || "");
      return { numeric, unit };
    })
    .filter(Boolean);
}

function clinicalExpectedUnit(question, expected) {
  const unit = normalizeUnit(question.unit || "");
  if (unit) return unit;
  const fromExpected = extractClinicalParts(expected).find((part) => part.unit)?.unit || "";
  if (fromExpected) return fromExpected;
  return "";
}

function isClinicalQuestion(question) {
  const unit = normalizeUnit(question.unit || "");
  const text = normalizeClinicalText(`${question.question || ""} ${question.instruction || ""} ${question.subtopic || ""}`);
  return Boolean(unit && clinicalUnits.includes(unit))
    || clinicalUnits.some((item) => text.includes(item))
    || /\b(dosis|paciente|clinico|clinica|tratamiento|farmaco|farmacia|concentracion|administrad|suero|flujo|mg\/kg|matroneria|obstetricia)\b/.test(text);
}

function allowsRounding(question) {
  const text = normalizeClinicalText(`${question.question || ""} ${question.instruction || ""}`);
  return text.includes("aproxima") || text.includes("redondea") || text.includes("aproximadamente");
}

function sameNumber(a, b, allowTolerance) {
  if (a === null || b === null) return false;
  return allowTolerance ? Math.abs(a - b) <= 0.01 : Object.is(a, b) || Math.abs(a - b) < 1e-12;
}

function compareClinicalAnswer(studentAnswer, expectedAnswer, question) {
  const studentParts = extractClinicalParts(studentAnswer);
  const expectedParts = extractClinicalParts(expectedAnswer);
  if (!studentParts.length || !expectedParts.length || studentParts.length !== expectedParts.length) return false;
  const expectedUnit = clinicalExpectedUnit(question, expectedAnswer);
  const allowTolerance = allowsRounding(question);
  const used = new Set();

  return expectedParts.every((expected, expectedIndex) => {
    const requiredUnit = expected.unit || expectedUnit;
    const index = studentParts.findIndex((student, studentIndex) => {
      if (used.has(studentIndex)) return false;
      if (!sameNumber(student.numeric, expected.numeric, allowTolerance)) return false;
      if (student.unit && requiredUnit && student.unit !== requiredUnit) return false;
      if (student.unit && !requiredUnit && expected.unit && student.unit !== expected.unit) return false;
      return true;
    });
    if (index === -1) return false;
    used.add(index);
    return expectedIndex >= 0;
  });
}

function splitSolutions(value) {
  return stripVariableLabels(value)
    .split(/[;,]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function normalizeFormula(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "")
    .replace(/[{}[\]]/g, "")
    .replaceAll("âˆ’", "-")
    .replaceAll("Â·", "*")
    .replaceAll("Ã·", "/")
    .replace(/^[a-z0-9_]+\s*=/g, "")
    .replace(/volumen/g, "v")
    .replace(/masa/g, "m")
    .replace(/concentracion/g, "c")
    .replace(/flujo/g, "f")
    .replace(/tiempo/g, "t")
    .replace(/\*1(?!\d)/g, "")
    .replace(/\/1(?!\d)/g, "")
    .replace(/\+\-/g, "-")
    .replace(/\-\-/g, "+")
    .replace(/([a-z])\*([a-z])/g, "$1$2");
}

function toEvaluableFormula(value) {
  return normalizeFormula(value)
    .replace(/\^/g, "**")
    .replace(/sqrt/g, "Math.sqrt")
    .replace(/(\d)([a-z])/g, "$1*$2")
    .replace(/([a-z])(\d)/g, "$1*$2")
    .replace(/([a-z])([a-z])/g, "$1*$2");
}

function evaluateFormulaAt(expression, values) {
  const js = toEvaluableFormula(expression);
  if (!/^[0-9a-z+\-*/().,\s^Mathsqrt]+$/.test(js)) return null;
  try {
    const names = Object.keys(values);
    const args = names.map((name) => values[name]);
    return Function(...names, `return ${js};`)(...args);
  } catch {
    return null;
  }
}

function compareNumericList(studentParts, expectedParts) {
  if (studentParts.length !== expectedParts.length) return false;
  const expected = expectedParts.map(parseNumeric);
  const student = studentParts.map(parseNumeric);
  if (expected.some((item) => item === null) || student.some((item) => item === null)) return false;
  const expectedSorted = [...expected].sort((a, b) => a - b);
  const studentSorted = [...student].sort((a, b) => a - b);
  return studentSorted.every((value, index) => Math.abs(value - expectedSorted[index]) <= 0.01);
}

function compareFormula(studentAnswer, expectedAnswer) {
  const student = normalizeFormula(studentAnswer);
  const expected = normalizeFormula(expectedAnswer);
  if (student === expected || student === expected.replace(/\*/g, "") || student.replace(/\*/g, "") === expected) return true;

  const samples = [
    { a: 2, b: 3, c: 5, d: 7, f: 11, m: 13, p: 17, q: 19, t: 23, v: 29, x: 31, y: 37, sc: 41, peso: 43, altura: 47 },
    { a: 5, b: 7, c: 11, d: 13, f: 17, m: 19, p: 23, q: 29, t: 31, v: 37, x: 41, y: 43, sc: 47, peso: 53, altura: 59 }
  ];
  return samples.every((sample) => {
    const s = evaluateFormulaAt(student, sample);
    const e = evaluateFormulaAt(expected, sample);
    return Number.isFinite(s) && Number.isFinite(e) && Math.abs(s - e) <= 1e-8;
  });
}

function isNoRealAnswer(value) {
  const text = String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return text.includes("sin solucion real") || text.includes("no tiene solucion real") || text.includes("no hay solucion real");
}

function inferErrorType(studentAnswer, question) {
  const studentParts = splitSolutions(studentAnswer);
  const clinical = isClinicalQuestion(question);
  const expectedParts = splitSolutions(question.correctAnswer);
  const topic = question.topic || "";
  const text = cleanAnswer(studentAnswer);

  if (!studentAnswer || !text) return "format_error";
  if (String(question.correctAnswer).toLowerCase().includes("sin") && studentParts.some((part) => parseNumeric(part) !== null)) return "no_real_solution_error";
  if (expectedParts.length > 1 && studentParts.length === 1) return "incomplete_answer";
  if (studentParts.some((part) => parseNumeric(part) === null) && topic !== "Ecuaciones literales") return "format_error";

  const expectedValues = expectedParts.map(parseNumeric).filter((value) => value !== null);
  const studentValues = studentParts.map(parseNumeric).filter((value) => value !== null);
  if (expectedValues.length && studentValues.length) {
    const signMatch = studentValues.some((value) => expectedValues.some((expected) => Math.abs(value + expected) <= 0.01));
    if (signMatch) return "sign_error";
    const close = studentValues.some((value) => expectedValues.some((expected) => Math.abs(value - expected) <= Math.max(1, Math.abs(expected) * 0.2)));
    if (close) return "arithmetic_error";
  }

  if (topic.includes("literales")) return "literal_isolation_error";
  if (topic.includes("fraccionarias")) return "denominator_error";
  if (topic.includes("segundo grado")) {
    if (studentAnswer.toLowerCase().includes("no real")) return "no_real_solution_error";
    if (question.question?.includes("^2")) return "formula_error";
    return "coefficient_error";
  }
  if (topic.includes("exponenciales")) return "formula_error";
  return "unknown";
}

export function validateAnswer(studentAnswer, question) {
  const accepted = [question.correctAnswer, ...(question.acceptedAnswers || [])].map(String);
  const studentParts = splitSolutions(studentAnswer);
  const clinical = isClinicalQuestion(question);

  for (const expected of accepted) {
    if (isNoRealAnswer(expected) && isNoRealAnswer(studentAnswer)) {
      return { correct: true, normalized: "sin solución real", errorType: null, feedback: "Correcto." };
    }
    if (clinical && compareClinicalAnswer(studentAnswer, expected, question)) {
      return { correct: true, normalized: normalizeClinicalText(studentAnswer), errorType: null, feedback: "Correcto." };
    }
    if (cleanAnswer(studentAnswer) === cleanAnswer(expected)) {
      return { correct: true, normalized: cleanAnswer(studentAnswer), errorType: null, feedback: "Correcto." };
    }
    const expectedParts = splitSolutions(expected);
    if (!clinical && compareNumericList(studentParts, expectedParts)) {
      return { correct: true, normalized: studentParts.join(", "), errorType: null, feedback: "Correcto." };
    }
    if (question.topic === "Ecuaciones literales" && compareFormula(studentAnswer, expected)) {
      return { correct: true, normalized: normalizeFormula(studentAnswer), errorType: null, feedback: "Correcto." };
    }
  }

  const errorType = inferErrorType(studentAnswer, question);
  return { correct: false, normalized: cleanAnswer(studentAnswer), errorType, feedback: feedbackByType[errorType] || feedbackByType.unknown };
}

export { feedbackByType };
export const __testables = { parseNumeric, splitSolutions, normalizeFormula, isClinicalQuestion, compareClinicalAnswer };
