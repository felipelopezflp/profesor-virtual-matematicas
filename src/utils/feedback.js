export function buildFeedbackMessage({ isCorrect, explanation }) {
  if (isCorrect) return "Correcto.";
  const clean = String(explanation || "")
    .replace(/(Aun no esta correcto\.?\s*)+/gi, "")
    .replace(/(Aún no está correcto\.?\s*)+/gi, "")
    .replace(/(Buen intento\.?\s*)+/gi, "")
    .trim();
  return `Buen intento. ${clean}`.trim();
}
