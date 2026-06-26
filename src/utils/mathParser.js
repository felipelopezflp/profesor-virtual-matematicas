function normalize(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replaceAll("−", "-")
    .replaceAll("²", "^2");
}

function fmt(value) {
  return Number.isInteger(value) ? String(value) : Number(value.toFixed(2)).toString();
}

export function detectExerciseType(input) {
  const text = normalize(input);
  if (text.includes("log(") || /\d+\^\(?x/.test(text)) return "exponential";
  if (text.includes("x^2")) return "quadratic";
  if (text.includes("/") && text.includes("x")) return "fractional";
  if (text.includes("x") && text.includes("=")) return "linear";
  return "unknown";
}

export function solveSimpleExercise(input) {
  const text = normalize(input);
  let match = text.match(/^(-?\d*)x([+-]\d+)?=(-?\d+)$/);
  if (match) {
    const a = match[1] === "" ? 1 : match[1] === "-" ? -1 : Number(match[1]);
    const b = Number(match[2] || 0);
    const c = Number(match[3]);
    const x = (c - b) / a;
    return { solved: true, topic: "linear", answer: fmt(x), steps: [`Restamos ${b}: ${a}x = ${c - b}.`, `Dividimos por ${a}: x = ${fmt(x)}.`, `Verificación: ${a}(${fmt(x)}) ${b >= 0 ? "+ " + b : "- " + Math.abs(b)} = ${c}.`] };
  }

  match = text.match(/^(-?\d+)\(x([+-]\d+)\)=(-?\d+)$/);
  if (match) {
    const a = Number(match[1]);
    const b = Number(match[2]);
    const c = Number(match[3]);
    const x = c / a - b;
    return { solved: true, topic: "linear", answer: fmt(x), steps: [`Dividimos por ${a}: x ${b >= 0 ? "+ " + b : "- " + Math.abs(b)} = ${fmt(c / a)}.`, `Despejamos: x = ${fmt(x)}.`, `Verificación: ${a}(${fmt(x)} ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}) = ${c}.`] };
  }

  match = text.match(/^x\/(-?\d+)([+-]\d+)?=(-?\d+)$/);
  if (match) {
    const denominator = Number(match[1]);
    const b = Number(match[2] || 0);
    const c = Number(match[3]);
    const x = (c - b) * denominator;
    return { solved: true, topic: "fractional", answer: fmt(x), steps: [`Restamos ${b}: x/${denominator} = ${c - b}.`, `Multiplicamos por ${denominator}: x = ${fmt(x)}.`] };
  }

  match = text.match(/^x\/(-?\d+)\+(-?\d+)\/(-?\d+)=(-?\d+)$/);
  if (match) {
    const a = Number(match[1]);
    const n = Number(match[2]);
    const d = Number(match[3]);
    const c = Number(match[4]);
    const x = a * (c - n / d);
    return { solved: true, topic: "fractional", answer: fmt(x), steps: [`Restamos ${n}/${d}: x/${a} = ${fmt(c - n / d)}.`, `Multiplicamos por ${a}: x = ${fmt(x)}.`] };
  }

  match = text.match(/^\(x([+-]\d+)\)\/(-?\d+)=(-?\d+)$/);
  if (match) {
    const b = Number(match[1]);
    const denominator = Number(match[2]);
    const c = Number(match[3]);
    const x = c * denominator - b;
    return { solved: true, topic: "fractional", answer: fmt(x), steps: [`Multiplicamos por ${denominator}: x ${b >= 0 ? "+ " + b : "- " + Math.abs(b)} = ${c * denominator}.`, `Despejamos: x = ${fmt(x)}.`] };
  }

  match = text.match(/^x\^2([+-]\d+)x([+-]\d+)=0$/);
  if (match) {
    const b = Number(match[1]);
    const c = Number(match[2]);
    for (let r1 = -20; r1 <= 20; r1 += 1) {
      for (let r2 = -20; r2 <= 20; r2 += 1) {
        if (r1 + r2 === -b && r1 * r2 === c) {
          return { solved: true, topic: "quadratic", answer: `${r1}, ${r2}`, steps: [`Buscamos dos números que sumen ${-b} y multipliquen ${c}.`, `Factorizamos: (x ${r1 >= 0 ? "-" : "+"} ${Math.abs(r1)})(x ${r2 >= 0 ? "-" : "+"} ${Math.abs(r2)}) = 0.`, `Soluciones: x = ${r1}, x = ${r2}.`] };
        }
      }
    }
  }

  match = text.match(/^x\^2-(\d+)=0$/);
  if (match) {
    const root = Math.sqrt(Number(match[1]));
    if (Number.isInteger(root)) return { solved: true, topic: "quadratic", answer: `${-root}, ${root}`, steps: [`Es diferencia de cuadrados: x² - ${match[1]} = 0.`, `x² = ${match[1]}.`, `x = -${root} o x = ${root}.`] };
  }

  match = text.match(/^x\^2\+(\d+)=0$/);
  if (match) {
    return { solved: true, topic: "quadratic", answer: "sin solución real", steps: [`x² = -${match[1]}.`, "Ningún número real al cuadrado da negativo.", "No tiene solución real."] };
  }

  match = text.match(/^(\d+)\^\(x([+-]\d+)\)=(\d+)$/);
  if (match) {
    const base = Number(match[1]);
    const shift = Number(match[2]);
    const value = Number(match[3]);
    const exponent = Math.round(Math.log(value) / Math.log(base));
    if (base ** exponent === value) {
      const x = exponent - shift;
      return { solved: true, topic: "exponential", answer: String(x), steps: [`Escribimos ${value} como ${base}^${exponent}.`, `Igualamos exponentes: x ${shift >= 0 ? "+ " + shift : "- " + Math.abs(shift)} = ${exponent}.`, `x = ${x}.`] };
    }
  }

  match = text.match(/^(\d+)\^x=(\d+)$/);
  if (match) {
    const base = Number(match[1]);
    const value = Number(match[2]);
    const exponent = Math.round(Math.log(value) / Math.log(base));
    if (base ** exponent === value) return { solved: true, topic: "exponential", answer: String(exponent), steps: [`Escribimos ${value} como ${base}^${exponent}.`, `Como las bases son iguales, x = ${exponent}.`] };
  }

  match = text.match(/^log\(x\)=(\d+)$/);
  if (match) {
    const answer = 10 ** Number(match[1]);
    return { solved: true, topic: "exponential", answer: String(answer), steps: [`log(x) = ${match[1]} equivale a x = 10^${match[1]}.`, `x = ${answer}.`] };
  }

  return {
    solved: false,
    topic: detectExerciseType(input),
    answer: "",
    steps: ["No pude resolverlo automáticamente con seguridad.", "Ordena la ecuación, identifica el tipo y aplica el procedimiento del tema.", "Si quieres, crea una evaluación de ese tema para practicar con corrección automática."]
  };
}
