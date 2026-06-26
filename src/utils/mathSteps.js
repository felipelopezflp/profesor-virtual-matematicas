export const topics = [
  { id: "linear", name: "Ecuaciones de primer grado" },
  { id: "fractional", name: "Ecuaciones fraccionarias de primer grado" },
  { id: "literal", name: "Ecuaciones literales" },
  { id: "quadratic", name: "Ecuaciones de segundo grado" },
  { id: "exponential", name: "Ecuaciones exponenciales y logarítmicas" }
];

export const topicNames = Object.fromEntries(topics.map((topic) => [topic.id, topic.name]));
export const topicIdsByName = Object.fromEntries(topics.map((topic) => [topic.name, topic.id]));

export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

export function simplifyFraction(numerator, denominator) {
  if (denominator < 0) {
    numerator *= -1;
    denominator *= -1;
  }
  const divisor = gcd(numerator, denominator);
  return [numerator / divisor, denominator / divisor];
}

export function formatNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(2)).toString();
}

export function formatFraction(numerator, denominator) {
  const [n, d] = simplifyFraction(numerator, denominator);
  return d === 1 ? String(n) : `${n}/${d}`;
}

export function makeReinforcement(topic, errorProbable, shortClass, example, practice, exampleSteps) {
  const steps = exampleSteps || String(example).split("->").map((step) => step.trim()).filter(Boolean);
  return {
    topic,
    errorProbable,
    shortClass,
    keyRule: shortClass.split(".")[0] + ".",
    example,
    exampleSteps: steps,
    practice
  };
}
