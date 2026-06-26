function stripAccents(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function readGroup(text, start) {
  if (text[start] !== "{") return null;
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    if (text[index] === "{") depth += 1;
    if (text[index] === "}") depth -= 1;
    if (depth === 0) return { content: text.slice(start + 1, index), end: index + 1 };
  }
  return null;
}

function replaceCommandWithGroups(text, command, mapper) {
  let output = "";
  for (let index = 0; index < text.length;) {
    if (text.startsWith(command, index)) {
      const groups = [];
      let cursor = index + command.length;
      while (text[cursor] === " ") cursor += 1;
      const first = readGroup(text, cursor);
      if (first) {
        groups.push(first.content);
        cursor = first.end;
        while (text[cursor] === " ") cursor += 1;
        const second = readGroup(text, cursor);
        if (second) {
          groups.push(second.content);
          cursor = second.end;
        }
        output += mapper(groups);
        index = cursor;
        continue;
      }
    }
    output += text[index];
    index += 1;
  }
  return output;
}

function wrapMathGroup(value) {
  const text = normalizeMathInput(value);
  return /^[a-zA-Z0-9.]+$/.test(text) ? text : `(${text})`;
}

function normalizePowers(text) {
  return text
    .replace(/\^\{([^{}]+)\}/g, "^$1")
    .replace(/([a-zA-Z0-9)\]])²/g, "$1^2");
}

function normalizeSpacing(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s*=\s*/g, " = ")
    .replace(/\s*\+\s*/g, " + ")
    .replace(/\s+-\s*/g, " - ")
    .replace(/\s*\*\s*/g, " * ")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s+,/g, ",")
    .replace(/,\s*/g, ", ")
    .trim();
}

function normalizeDecimalCommas(text) {
  return text.replace(/(\d),(\d)/g, "$1.$2");
}

export function normalizeMathInput(input = "") {
  let text = stripAccents(input)
    .replace(/\\\\/g, "\\")
    .replace(/\\left/g, "")
    .replace(/\\right/g, "")
    .replace(/\\,/g, " ")
    .replace(/\\;/g, " ")
    .replace(/\\mathrm\{([^{}]+)\}/g, "$1")
    .replace(/\\text\{([^{}]+)\}/g, "$1")
    .replace(/\\cdot|\\times|×/g, "*")
    .replace(/\\div|÷/g, "/")
    .replace(/\\log/g, "log")
    .replace(/\\ln/g, "ln")
    .replace(/√\s*([0-9a-zA-Z.]+)/g, "sqrt($1)")
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, "sqrt($1)")
    .replace(/mg\s*\/\s*ml/gi, "mg/mL")
    .replace(/mg\s+por\s+ml/gi, "mg/mL");

  for (let attempt = 0; attempt < 12 && text.includes("\\frac"); attempt += 1) {
    text = replaceCommandWithGroups(text, "\\frac", ([numerator, denominator]) => `${wrapMathGroup(numerator)}/${wrapMathGroup(denominator)}`);
  }

  text = normalizePowers(text);
  text = normalizeDecimalCommas(text);
  text = text
    .replace(/([a-zA-Z])\s+\(/g, "$1(")
    .replace(/\s+([a-zA-Z]+\/[a-zA-Z]+)/g, " $1")
    .replace(/\bmL\b/g, "mL")
    .replace(/\bml\b/g, "mL");

  return normalizeSpacing(text);
}

export function normalizePlainAnswer(input = "") {
  return normalizeMathInput(input);
}
