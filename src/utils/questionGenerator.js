import { formatFraction, makeReinforcement, topicNames } from "./mathSteps.js";
import { getUsedQuestions, isQuestionRepeated } from "./storage.js";

const choice = (items) => items[Math.floor(Math.random() * items.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sign = (n) => (n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`);
const cleanKey = (value) => String(value).toLowerCase().replace(/\s+/g, "");
const recentQuestionKeys = [];
const maxRecentQuestions = 120;

function formatValue(value) {
  return Number.isInteger(value) ? String(value) : Number(value.toFixed(2)).toString();
}

export function buildQuestionSignature(question) {
  return cleanKey([
    question.topicId,
    question.difficulty,
    question.questionKind,
    question.templateId,
    question.question,
    question.correctAnswer
  ].join("|"));
}

export function getRecentQuestionKey(question) {
  return buildQuestionSignature(question);
}

export function avoidRecentDuplicates(question) {
  const signature = buildQuestionSignature(question);
  return !recentQuestionKeys.includes(signature);
}

function rememberRecentQuestion(question) {
  const signature = buildQuestionSignature(question);
  recentQuestionKeys.push(signature);
  while (recentQuestionKeys.length > maxRecentQuestions) recentQuestionKeys.shift();
}

function idFor(topic, difficulty, templateId, question, answer) {
  const raw = `${topic}|${difficulty}|${templateId}|${question}|${answer}`;
  return `${topic}-${difficulty}-${btoa(unescape(encodeURIComponent(raw))).replace(/=+/g, "")}`;
}

function topicReinforcement(topicId, errorProbable, shortClass, example, practice) {
  return makeReinforcement(topicNames[topicId], errorProbable, shortClass, example, practice);
}

function build({
  topicId,
  difficulty = "medio",
  questionKind = "ejercicio",
  templateId,
  subtopic,
  question,
  instruction = "Resuelve y escribe solo la respuesta final.",
  correctAnswer,
  acceptedAnswers = [],
  steps = [],
  hint,
  explanation,
  reinforcement,
  unit = ""
}) {
  const normalizedTemplate = templateId || `${topicId}-${questionKind}-${subtopic || "general"}`;
  const detailed = steps.length ? steps : [explanation || `Respuesta: ${correctAnswer}.`];
  return {
    id: idFor(topicId, difficulty, normalizedTemplate, question, correctAnswer),
    topic: topicNames[topicId],
    topicId,
    subtopic: subtopic || topicNames[topicId],
    difficulty,
    questionKind,
    question,
    instruction,
    correctAnswer,
    acceptedAnswers,
    steps: detailed,
    stepsShort: detailed.slice(0, 3),
    stepsDetailed: detailed,
    hint: hint || "Identifica la variable y aplica operaciones inversas.",
    explanation: explanation || detailed.join(" "),
    reinforcement,
    unit,
    templateId: normalizedTemplate,
    problemType: normalizedTemplate,
    fingerprint: cleanKey(`${topicId}|${difficulty}|${questionKind}|${normalizedTemplate}|${question}|${correctAnswer}`)
  };
}

function withUnits(value, unit) {
  return unit ? [String(value), `${value} ${unit}`, `${value}${unit}`] : [String(value)];
}

function linearReinforcement(example, practice) {
  return topicReinforcement(
    "linear",
    "Puede haber un error al cambiar un termino de lado, distribuir parentesis o dividir por el coeficiente.",
    "En ecuaciones de primer grado se busca dejar la variable sola conservando la igualdad.",
    example,
    practice
  );
}

export function generateLinearQuestion(difficulty = "medio") {
  if (difficulty === "base") {
    const templates = [
      () => build({
        topicId: "linear",
        difficulty,
        templateId: "linear-base-ax-plus-b",
        subtopic: "Despeje directo ax + b = c",
        question: "2x + 5 = 11",
        correctAnswer: "3",
        acceptedAnswers: ["x=3"],
        steps: ["Resta 5: 2x = 6.", "Divide por 2.", "x = 3."],
        hint: "Elimina primero el +5.",
        reinforcement: linearReinforcement("2x + 5 = 11 -> x = 3", ["2x + 3 = 9", "4x + 1 = 13"])
      }),
      () => build({
        topicId: "linear",
        difficulty,
        templateId: "linear-base-x-minus-b",
        subtopic: "Despeje x - b = c",
        question: "x - 4 = 9",
        correctAnswer: "13",
        acceptedAnswers: ["x=13"],
        steps: ["Suma 4 a ambos lados.", "x = 13."],
        hint: "La operacion inversa de restar 4 es sumar 4.",
        reinforcement: linearReinforcement("x - 4 = 9 -> x = 13", ["x - 6 = 8", "x + 5 = 12"])
      }),
      () => build({
        topicId: "linear",
        difficulty,
        templateId: "linear-base-ax",
        subtopic: "Despeje ax = c",
        question: "3x = 18",
        correctAnswer: "6",
        acceptedAnswers: ["x=6"],
        steps: ["Divide por 3 ambos lados.", "x = 6."],
        hint: "La variable esta multiplicada por 3.",
        reinforcement: linearReinforcement("3x = 18 -> x = 6", ["5x = 20", "7x = 21"])
      })
    ];
    return choice(templates)();
  }

  if (difficulty === "dificil") {
    const templates = [
      () => {
        const q = "5[-3(2u - 7 + 8u - 2) - 5u + 2] = 4 - (u - 3)";
        return build({
          topicId: "linear",
          difficulty,
          templateId: "linear-hard-nested-parentheses",
          subtopic: "Parentesis dobles y distribucion extensa",
          question: q,
          correctAnswer: "23/29",
          acceptedAnswers: ["u=23/29", "0.79"],
          steps: [
            "Dentro del parentesis: 2u - 7 + 8u - 2 = 10u - 9.",
            "-3(10u - 9) - 5u + 2 = -35u + 29.",
            "Multiplica por 5: -175u + 145 = 7 - u.",
            "-174u = -138.",
            "u = 23/29."
          ],
          hint: "Reduce primero dentro de los corchetes.",
          reinforcement: linearReinforcement(`${q} -> u = 23/29`, ["3[2(x-1)-4x]=5-x", "2[3(x+1)-5]=x-4"])
        });
      },
      () => {
        const x = rand(2, 9);
        const a = rand(3, 7);
        const b = rand(2, 8);
        const c = rand(2, 6);
        const d = a * (x + b) - c * (x - 2);
        return build({
          topicId: "linear",
          difficulty,
          templateId: "linear-hard-parentheses-both-sides",
          subtopic: "Variables y parentesis a ambos lados",
          question: `${a}(x + ${b}) - ${c}(x - 2) = ${d}`,
          correctAnswer: String(x),
          acceptedAnswers: [`x=${x}`],
          steps: [
            `Distribuye: ${a}x + ${a * b} - ${c}x + ${2 * c} = ${d}.`,
            `Reduce: ${a - c}x + ${a * b + 2 * c} = ${d}.`,
            `${a - c}x = ${d - (a * b + 2 * c)}.`,
            `x = ${x}.`
          ],
          hint: "Distribuye antes de mover terminos.",
          reinforcement: linearReinforcement("Parentesis a ambos lados", [`${a + 1}(x + ${b}) - ${c}(x - 1) = ${(a + 1) * (x + b) - c * (x - 1)}`])
        });
      },
      () => {
        const x = choice([1.5, 2.5, 3.5, 4.5]);
        const q = `1.2x + 3.4 = ${Number((1.2 * x + 3.4).toFixed(2))}`;
        return build({
          topicId: "linear",
          difficulty,
          templateId: "linear-hard-decimals",
          subtopic: "Ecuacion con decimales",
          question: q,
          correctAnswer: String(x),
          acceptedAnswers: [`x=${x}`],
          steps: [`Resta 3.4: 1.2x = ${Number((1.2 * x).toFixed(2))}.`, "Divide por 1.2.", `x = ${x}.`],
          hint: "Trabaja con decimales manteniendo dos cifras cuando sea necesario.",
          reinforcement: linearReinforcement(`${q} -> x = ${x}`, ["0.5x + 2 = 5", "1.5x - 3 = 6"])
        });
      }
    ];
    return choice(templates)();
  }

  const templates = [
    () => {
      const x = rand(2, 9);
      const a = rand(2, 6);
      const b = rand(1, 9);
      const c = rand(1, 5);
      const d = (a - c) * x + b;
      return build({
        topicId: "linear",
        difficulty,
        templateId: "linear-medium-both-sides",
        subtopic: "Variables a ambos lados",
        question: `${a}x + ${b} = ${c}x + ${d}`,
        correctAnswer: String(x),
        acceptedAnswers: [`x=${x}`],
        steps: [`${a}x - ${c}x = ${d} - ${b}.`, `${a - c}x = ${(a - c) * x}.`, `x = ${x}.`],
        hint: "Agrupa variables en un lado y numeros en el otro.",
        reinforcement: linearReinforcement("Variables a ambos lados", [`${a + 1}x + ${b} = ${c}x + ${(a + 1 - c) * x + b}`])
      });
    },
    () => {
      const x = rand(2, 8);
      const a = rand(2, 5);
      const b = rand(1, 6);
      const right = a * (x + b);
      return build({
        topicId: "linear",
        difficulty,
        templateId: "linear-medium-simple-parentheses",
        subtopic: "Parentesis simples",
        question: `${a}(x + ${b}) = ${right}`,
        correctAnswer: String(x),
        acceptedAnswers: [`x=${x}`],
        steps: [`Divide por ${a}: x + ${b} = ${x + b}.`, `Resta ${b}.`, `x = ${x}.`],
        hint: "Puedes dividir primero o distribuir.",
        reinforcement: linearReinforcement("Parentesis simples", [`${a}(x + ${b + 1}) = ${a * (x + b + 1)}`])
      });
    },
    () => {
      const x = rand(4, 12);
      const q = `x/2 + 3 = ${x / 2 + 3}`;
      return build({
        topicId: "linear",
        difficulty,
        templateId: "linear-medium-simple-fraction",
        subtopic: "Lineal con fraccion simple",
        question: q,
        correctAnswer: String(x),
        acceptedAnswers: [`x=${x}`],
        steps: ["Resta 3.", `x/2 = ${x / 2}.`, "Multiplica por 2.", `x = ${x}.`],
        hint: "Aisla x/2 antes de multiplicar.",
        reinforcement: linearReinforcement(`${q} -> x = ${x}`, [`x/3 + 2 = ${x / 3 + 2}`])
      });
    }
  ];
  return choice(templates)();
}

function fractionalReinforcement(example, practice) {
  return topicReinforcement(
    "fractional",
    "Probablemente no se multiplico toda la ecuacion por el m.c.m. o se perdio un denominador.",
    "En ecuaciones fraccionarias conviene multiplicar todos los terminos por el m.c.m. de los denominadores.",
    example,
    practice
  );
}

export function generateFractionalQuestion(difficulty = "medio") {
  if (difficulty === "base") {
    const templates = [
      () => build({
        topicId: "fractional",
        difficulty,
        templateId: "fractional-base-half",
        subtopic: "Fraccion simple",
        question: "x/2 = 6",
        correctAnswer: "12",
        acceptedAnswers: ["x=12"],
        steps: ["Multiplica por 2 ambos lados.", "x = 12."],
        hint: "El 2 esta dividiendo a x.",
        reinforcement: fractionalReinforcement("x/2 = 6 -> x = 12", ["x/3 = 5", "x/4 = 7"])
      }),
      () => build({
        topicId: "fractional",
        difficulty,
        templateId: "fractional-base-third-plus",
        subtopic: "Fraccion con suma",
        question: "x/3 + 2 = 8",
        correctAnswer: "18",
        acceptedAnswers: ["x=18"],
        steps: ["Resta 2: x/3 = 6.", "Multiplica por 3.", "x = 18."],
        hint: "Elimina primero el +2.",
        reinforcement: fractionalReinforcement("x/3 + 2 = 8 -> x = 18", ["x/2 + 1 = 6", "x/5 + 3 = 7"])
      })
    ];
    return choice(templates)();
  }

  if (difficulty === "dificil") {
    const templates = [
      () => {
        const x = rand(4, 16);
        const q = `(x + 3)/4 + (x - 1)/6 = ${formatFraction((x + 3) * 3 + (x - 1) * 2, 12)}`;
        return build({
          topicId: "fractional",
          difficulty,
          templateId: "fractional-hard-parentheses-three-denominators",
          subtopic: "Fracciones con parentesis y m.c.m.",
          question: q,
          correctAnswer: String(x),
          acceptedAnswers: [`x=${x}`],
          steps: ["El m.c.m. de 4 y 6 es 12.", `Multiplica por 12: 3(x+3) + 2(x-1) = ${(x + 3) * 3 + (x - 1) * 2}.`, `5x + 7 = ${5 * x + 7}.`, `x = ${x}.`],
          hint: "Multiplica cada termino por 12.",
          reinforcement: fractionalReinforcement(q, ["(x+1)/3 + (x-2)/4 = 5", "(x+2)/5 - (x-1)/3 = 1"])
        });
      },
      () => {
        const x = rand(3, 13);
        const right = formatFraction((x + 2) * 5 - (x - 1) * 3, 30);
        const q = `(x + 2)/6 - (x - 1)/10 = ${right}`;
        return build({
          topicId: "fractional",
          difficulty,
          templateId: "fractional-hard-both-sides",
          subtopic: "Fracciones combinadas",
          question: q,
          correctAnswer: String(x),
          acceptedAnswers: [`x=${x}`],
          steps: ["El m.c.m. de 6 y 10 es 30.", "Multiplica toda la igualdad por 30.", `5(x+2) - 3(x-1) = ${Number(right.split("/")[0]) || ((x + 2) * 5 - (x - 1) * 3)}.`, `2x + 13 = ${2 * x + 13}.`, `x = ${x}.`],
          hint: "No distribuyas hasta eliminar denominadores.",
          reinforcement: fractionalReinforcement(q, ["(x+4)/8 - (x-2)/6 = 1", "(2x-1)/5 = (x+3)/4"])
        });
      }
    ];
    return choice(templates)();
  }

  const templates = [
    () => {
      const x = choice([6, 8, 10, 12, 14]);
      const q = `x/2 + 3/4 = ${formatFraction(2 * x + 3, 4)}`;
      return build({
        topicId: "fractional",
        difficulty,
        templateId: "fractional-medium-two-denominators",
        subtopic: "Dos denominadores",
        question: q,
        correctAnswer: String(x),
        acceptedAnswers: [`x=${x}`],
        steps: ["El m.c.m. de 2 y 4 es 4.", `Multiplica por 4: 2x + 3 = ${2 * x + 3}.`, `x = ${x}.`],
        hint: "Usa m.c.m. 4.",
        reinforcement: fractionalReinforcement(q, [`x/2 + 1/4 = ${formatFraction(2 * x + 1, 4)}`])
      });
    },
    () => {
      const x = rand(3, 15);
      const q = `x/3 + x/6 = ${formatFraction(x, 2)}`;
      return build({
        topicId: "fractional",
        difficulty,
        templateId: "fractional-medium-variable-both-terms",
        subtopic: "Variable en dos fracciones",
        question: q,
        correctAnswer: String(x),
        acceptedAnswers: [`x=${x}`],
        steps: ["El m.c.m. de 3 y 6 es 6.", `Multiplica por 6: 2x + x = ${3 * x}.`, `3x = ${3 * x}.`, `x = ${x}.`],
        hint: "La variable aparece en dos fracciones.",
        reinforcement: fractionalReinforcement(q, ["x/4 + x/2 = 9", "x/5 + x/10 = 6"])
      });
    }
  ];
  return choice(templates)();
}

function literalReinforcement(example, practice) {
  return topicReinforcement(
    "literal",
    "Puede faltar aislar la variable pedida, factorizarla o conservar sus unidades.",
    "En ecuaciones literales, las otras letras se tratan como constantes y se despeja con operaciones inversas.",
    example,
    practice
  );
}

export function generateLiteralQuestion(difficulty = "medio") {
  if (difficulty === "base") {
    const templates = [
      () => build({
        topicId: "literal",
        difficulty,
        templateId: "literal-base-speed-d",
        subtopic: "Despeje de formula simple",
        question: "v = d/t. Despeja d",
        correctAnswer: "v*t",
        acceptedAnswers: ["d=vt", "d=v*t", "vt"],
        steps: ["Multiplica ambos lados por t.", "vt = d.", "d = vt."],
        hint: "d esta dividida por t.",
        reinforcement: literalReinforcement("v = d/t -> d = vt", ["m = p/t. Despeja p", "C = D/V. Despeja D"])
      }),
      () => build({
        topicId: "literal",
        difficulty,
        templateId: "literal-base-density-m",
        subtopic: "Despeje masa desde densidad",
        question: "d = m/V. Despeja m",
        correctAnswer: "d*V",
        acceptedAnswers: ["m=dV", "m=d*V", "dV"],
        steps: ["Multiplica ambos lados por V.", "dV = m.", "m = dV."],
        hint: "V esta dividiendo a m.",
        reinforcement: literalReinforcement("d = m/V -> m = dV", ["C = M/V. Despeja M", "v = d/t. Despeja d"])
      })
    ];
    return choice(templates)();
  }

  if (difficulty === "dificil") {
    const templates = [
      () => build({
        topicId: "literal",
        difficulty,
        templateId: "literal-hard-body-surface",
        subtopic: "Formula con potencias y unidades",
        question: "SC = 0.007184 * peso^0.425 * altura^0.725. Despeja altura",
        correctAnswer: "(SC/(0.007184*peso^0.425))^(1/0.725)",
        acceptedAnswers: ["altura=(SC/(0.007184*peso^0.425))^(1/0.725)"],
        steps: ["Divide por 0.007184*peso^0.425.", "Queda altura^0.725 = SC/(0.007184*peso^0.425).", "Eleva a 1/0.725.", "altura = (SC/(0.007184*peso^0.425))^(1/0.725)."],
        hint: "Aisla primero la potencia de altura.",
        unit: "cm",
        reinforcement: literalReinforcement("SC = 0.007184*peso^0.425*altura^0.725", ["D = peso*dosisKg. Despeja peso", "F = V/t. Despeja t"])
      }),
      () => build({
        topicId: "literal",
        difficulty,
        templateId: "literal-hard-radical-denominator",
        subtopic: "Formula con raiz",
        question: "C = D / (2 + sqrt(t^2 + 1)). Despeja D",
        correctAnswer: "C*(2+sqrt(t^2+1))",
        acceptedAnswers: ["D=C*(2+sqrt(t^2+1))", "C(2+sqrt(t^2+1))"],
        steps: ["Multiplica ambos lados por (2 + sqrt(t^2 + 1)).", "D = C(2 + sqrt(t^2 + 1))."],
        hint: "Todo el denominador pasa multiplicando.",
        reinforcement: literalReinforcement("C = D/(2+sqrt(t^2+1)) -> D = C(2+sqrt(t^2+1))", ["A = B/(m+n). Despeja B"])
      }),
      () => build({
        topicId: "literal",
        difficulty,
        templateId: "literal-hard-repeated-variable",
        subtopic: "Variable repetida y factorizacion",
        question: "2t(m - t + 3a) - 1 = -5(a - m). Despeja a",
        correctAnswer: "(-2tm+2t^2+5m+1)/(6t+5)",
        acceptedAnswers: [
          "a=(-2tm+2t^2+5m+1)/(6t+5)",
          "a=(5m-2tm+2t^2+1)/(6t+5)",
          "a=(2t^2-2tm+5m+1)/(6t+5)"
        ],
        steps: ["Desarrolla: 2tm - 2t^2 + 6ta - 1 = -5a + 5m.", "Agrupa terminos con a: 6ta + 5a = -2tm + 2t^2 + 5m + 1.", "Factoriza: a(6t + 5) = -2tm + 2t^2 + 5m + 1.", "Divide por 6t + 5."],
        hint: "Agrupa y factoriza la variable pedida.",
        reinforcement: literalReinforcement("a(6t+5) = -2tm+2t^2+5m+1", ["ax + bx = c. Despeja x"])
      })
    ];
    return choice(templates)();
  }

  const templates = [
    () => {
      const weight = choice([45, 60, 72, 80]);
      const doseKg = choice([5, 8, 10, 12]);
      const total = weight * doseKg;
      return build({
        topicId: "literal",
        difficulty,
        templateId: "literal-medium-dose-replace",
        subtopic: "Dosis por peso con reemplazo",
        question: `D = peso * dosisKg. Calcula D si peso = ${weight} kg y dosisKg = ${doseKg} mg/kg.`,
        instruction: "Calcula la dosis total e incluye mg si quieres.",
        correctAnswer: String(total),
        acceptedAnswers: withUnits(total, "mg"),
        steps: [`D = ${weight} * ${doseKg}.`, `D = ${total} mg.`],
        hint: "Multiplica peso por dosis por kg.",
        unit: "mg",
        reinforcement: literalReinforcement("D = peso*dosisKg", ["D = 12*30", "D = 8*25"])
      });
    },
    () => build({
      topicId: "literal",
      difficulty,
      templateId: "literal-medium-concentration",
      subtopic: "Concentracion",
      question: "concentracion = masa / volumen. Despeja volumen",
      correctAnswer: "masa/concentracion",
      acceptedAnswers: ["volumen=masa/concentracion", "m/c", "masa/c"],
      steps: ["Multiplica por volumen: concentracion*volumen = masa.", "Divide por concentracion.", "volumen = masa/concentracion."],
      hint: "Primero elimina el denominador volumen.",
      unit: "mL",
      reinforcement: literalReinforcement("C = m/V -> V = m/C", ["F = V/t. Despeja V", "D = P*k. Despeja P"])
    }),
    () => build({
      topicId: "literal",
      difficulty,
      templateId: "literal-medium-flow",
      subtopic: "Flujo volumen/tiempo",
      question: "flujo = volumen / tiempo. Despeja tiempo",
      correctAnswer: "volumen/flujo",
      acceptedAnswers: ["tiempo=volumen/flujo", "V/F", "volumen/flujo"],
      steps: ["Multiplica por tiempo: flujo*tiempo = volumen.", "Divide por flujo.", "tiempo = volumen/flujo."],
      hint: "El tiempo esta dividiendo.",
      unit: "h",
      reinforcement: literalReinforcement("F = V/t -> t = V/F", ["v = d/t. Despeja t"])
    })
  ];
  return choice(templates)();
}

function quadraticReinforcement(example, practice) {
  return topicReinforcement(
    "quadratic",
    "Puede faltar una raiz, cambiar un signo o aplicar mal el discriminante.",
    "Ordena como ax^2 + bx + c = 0, calcula el discriminante y luego factoriza o usa formula general.",
    example,
    practice
  );
}

export function generateQuadraticQuestion(difficulty = "medio") {
  if (difficulty === "base") {
    const templates = [
      () => build({
        topicId: "quadratic",
        difficulty,
        templateId: "quadratic-base-difference",
        subtopic: "Diferencia de cuadrados simple",
        question: "x^2 - 4 = 0",
        correctAnswer: "-2, 2",
        acceptedAnswers: ["x=-2,2", "2,-2"],
        steps: ["x^2 = 4.", "x = -2 o x = 2."],
        hint: "Recuerda las dos raices.",
        reinforcement: quadraticReinforcement("x^2 - 4 = 0 -> x = -2, 2", ["x^2 - 9 = 0"])
      }),
      () => build({
        topicId: "quadratic",
        difficulty,
        templateId: "quadratic-base-square",
        subtopic: "Raices cuadradas",
        question: "x^2 = 25",
        correctAnswer: "-5, 5",
        acceptedAnswers: ["x=-5,5", "5,-5"],
        steps: ["Aplica raiz cuadrada a ambos lados.", "x = -5 o x = 5."],
        hint: "Una ecuacion cuadratica puede tener dos soluciones.",
        reinforcement: quadraticReinforcement("x^2 = 25 -> x = -5, 5", ["x^2 = 16"])
      })
    ];
    return choice(templates)();
  }

  if (difficulty === "dificil") {
    const templates = [
      () => build({
        topicId: "quadratic",
        difficulty,
        templateId: "quadratic-hard-not-ordered",
        subtopic: "Ecuacion no ordenada",
        question: "3x - 8 = -2x^2 - x",
        correctAnswer: "-1 - sqrt(5), -1 + sqrt(5)",
        acceptedAnswers: ["-3.24,1.24", "1.24,-3.24", "-1-sqrt(5),-1+sqrt(5)"],
        steps: ["Pasa todo a un lado: 2x^2 + 4x - 8 = 0.", "Divide por 2: x^2 + 2x - 4 = 0.", "Formula general: x = (-2 +- sqrt(4 + 16))/2.", "x = -1 +- sqrt(5)."],
        hint: "Primero ordena e iguala a cero.",
        reinforcement: quadraticReinforcement("3x - 8 = -2x^2 - x -> x = -1 +- sqrt(5)", ["x + 1 = -x^2 + 3"])
      }),
      () => build({
        topicId: "quadratic",
        difficulty,
        templateId: "quadratic-hard-irrational-discriminant",
        subtopic: "Discriminante no cuadrado perfecto",
        question: "2x^2 - 3x - 1 = 0",
        correctAnswer: "(3 - sqrt(17))/4, (3 + sqrt(17))/4",
        acceptedAnswers: ["-0.28,1.78", "1.78,-0.28"],
        steps: ["a = 2, b = -3, c = -1.", "Discriminante: 9 + 8 = 17.", "x = (3 +- sqrt(17))/4."],
        hint: "Deja la raiz exacta si no es cuadrado perfecto.",
        reinforcement: quadraticReinforcement("2x^2 - 3x - 1 = 0", ["3x^2 - 2x - 2 = 0"])
      }),
      () => build({
        topicId: "quadratic",
        difficulty,
        templateId: "quadratic-hard-no-real",
        subtopic: "Sin solucion real",
        question: "x^2 + 6x + 13 = 0",
        correctAnswer: "sin solucion real",
        acceptedAnswers: ["no tiene solucion real", "sin solución real"],
        steps: ["Discriminante: 36 - 52 = -16.", "Como el discriminante es negativo, no hay solucion real."],
        hint: "Mira el signo del discriminante.",
        reinforcement: quadraticReinforcement("x^2 + 6x + 13 = 0 -> sin solucion real", ["x^2 + 4x + 8 = 0"])
      })
    ];
    return choice(templates)();
  }

  const templates = [
    () => build({
      topicId: "quadratic",
      difficulty,
      templateId: "quadratic-medium-factor",
      subtopic: "Factorizacion",
      question: "x^2 + 5x + 6 = 0",
      correctAnswer: "-3, -2",
      acceptedAnswers: ["x=-3,-2", "-2,-3"],
      steps: ["Busca dos numeros que sumen 5 y multipliquen 6.", "Son 2 y 3.", "(x + 2)(x + 3) = 0.", "x = -2 o x = -3."],
      hint: "Busca suma y producto.",
      reinforcement: quadraticReinforcement("x^2 + 5x + 6 = 0", ["x^2 + 7x + 12 = 0"])
    }),
    () => build({
      topicId: "quadratic",
      difficulty,
      templateId: "quadratic-medium-double-root",
      subtopic: "Raiz doble",
      question: "x^2 - 6x + 9 = 0",
      correctAnswer: "3",
      acceptedAnswers: ["x=3", "3,3"],
      steps: ["Factoriza: (x - 3)^2 = 0.", "La raiz doble es x = 3."],
      hint: "Es un cuadrado perfecto.",
      reinforcement: quadraticReinforcement("x^2 - 6x + 9 = 0 -> x = 3", ["x^2 + 4x + 4 = 0"])
    }),
    () => build({
      topicId: "quadratic",
      difficulty,
      templateId: "quadratic-medium-common-factor",
      subtopic: "Factor comun",
      question: "x^2 - 7x = 0",
      correctAnswer: "0, 7",
      acceptedAnswers: ["x=0,7", "7,0"],
      steps: ["Factoriza x: x(x - 7) = 0.", "x = 0 o x = 7."],
      hint: "Saca factor comun x.",
      reinforcement: quadraticReinforcement("x^2 - 7x = 0", ["x^2 - 5x = 0"])
    })
  ];
  return choice(templates)();
}

function exponentialReinforcement(example, practice) {
  return topicReinforcement(
    "exponential",
    "Puede haber confusion entre base, exponente, argumento del logaritmo o propiedad usada.",
    "Si puedes igualar bases, iguala exponentes. En logaritmos, aplica propiedades solo sobre argumentos positivos.",
    example,
    practice
  );
}

export function generateExponentialQuestion(difficulty = "medio") {
  if (difficulty === "base") {
    const templates = [
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "exponential-base-three",
        subtopic: "Potencia base 3",
        question: "3^x = 81",
        correctAnswer: "4",
        acceptedAnswers: ["x=4"],
        steps: ["81 = 3^4.", "Entonces x = 4."],
        hint: "Escribe 81 como potencia de 3.",
        reinforcement: exponentialReinforcement("3^x = 81 -> x = 4", ["3^x = 27"])
      }),
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "exponential-base-two",
        subtopic: "Potencia base 2",
        question: "2^x = 16",
        correctAnswer: "4",
        acceptedAnswers: ["x=4"],
        steps: ["16 = 2^4.", "Entonces x = 4."],
        hint: "Convierte 16 en potencia de 2.",
        reinforcement: exponentialReinforcement("2^x = 16 -> x = 4", ["2^x = 32"])
      }),
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "exponential-base-log",
        subtopic: "Logaritmo comun",
        question: "log(x) = 2",
        correctAnswer: "100",
        acceptedAnswers: ["x=100"],
        steps: ["log(x)=2 significa 10^2 = x.", "x = 100."],
        hint: "En log comun la base es 10.",
        reinforcement: exponentialReinforcement("log(x)=2 -> x=100", ["log(x)=3"])
      })
    ];
    return choice(templates)();
  }

  if (difficulty === "dificil") {
    const templates = [
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "exponential-hard-equivalent-bases",
        subtopic: "Bases equivalentes",
        question: "4^x = 2^(x + 3)",
        correctAnswer: "3",
        acceptedAnswers: ["x=3"],
        steps: ["Escribe 4^x como (2^2)^x = 2^(2x).", "Iguala exponentes: 2x = x + 3.", "x = 3."],
        hint: "Convierte 4 a base 2.",
        reinforcement: exponentialReinforcement("4^x = 2^(x+3)", ["9^x = 3^(x+2)"])
      }),
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "exponential-hard-inverse-base",
        subtopic: "Base inversa",
        question: "(1/3)^x = 27",
        correctAnswer: "-3",
        acceptedAnswers: ["x=-3"],
        steps: ["(1/3)^x = 3^(-x).", "27 = 3^3.", "-x = 3.", "x = -3."],
        hint: "1/3 es 3^-1.",
        reinforcement: exponentialReinforcement("(1/3)^x = 27", ["(1/2)^x = 8"])
      }),
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "log-hard-product-property",
        subtopic: "Propiedad producto de logaritmos",
        question: "log(x) + log(5) = log(40)",
        correctAnswer: "8",
        acceptedAnswers: ["x=8"],
        steps: ["Usa log(A)+log(B)=log(AB).", "log(5x)=log(40).", "5x = 40.", "x = 8."],
        hint: "Suma de logaritmos equivale a producto.",
        reinforcement: exponentialReinforcement("log(x)+log(5)=log(40)", ["log(x)+log(3)=log(21)"])
      }),
      () => build({
        topicId: "exponential",
        difficulty,
        templateId: "log-hard-quotient-property",
        subtopic: "Propiedad cociente de logaritmos",
        question: "log(3x) - log(2) = log(12)",
        correctAnswer: "8",
        acceptedAnswers: ["x=8"],
        steps: ["Usa log(A)-log(B)=log(A/B).", "log(3x/2)=log(12).", "3x/2 = 12.", "x = 8."],
        hint: "Resta de logaritmos equivale a cociente.",
        reinforcement: exponentialReinforcement("log(3x)-log(2)=log(12)", ["log(5x)-log(4)=log(10)"])
      })
    ];
    return choice(templates)();
  }

  const templates = [
    () => build({
      topicId: "exponential",
      difficulty,
      templateId: "exponential-medium-shift",
      subtopic: "Exponente con desplazamiento",
      question: "3^(x + 1) = 81",
      correctAnswer: "3",
      acceptedAnswers: ["x=3"],
      steps: ["81 = 3^4.", "x + 1 = 4.", "x = 3."],
      hint: "Iguala exponentes luego de escribir 81 en base 3.",
      reinforcement: exponentialReinforcement("3^(x+1)=81", ["2^(x+2)=32"])
    }),
    () => build({
      topicId: "exponential",
      difficulty,
      templateId: "log-medium-equal-arguments",
      subtopic: "Logaritmos iguales",
      question: "log(x + 4) = log(12)",
      correctAnswer: "8",
      acceptedAnswers: ["x=8"],
      steps: ["Si log(A)=log(B), entonces A=B.", "x + 4 = 12.", "x = 8."],
      hint: "Iguala los argumentos.",
      reinforcement: exponentialReinforcement("log(x+4)=log(12)", ["log(2x)=log(18)"])
    }),
    () => build({
      topicId: "exponential",
      difficulty,
      templateId: "log-medium-power-property",
      subtopic: "Propiedad potencia",
      question: "log(x^2) = log(49), con x positivo",
      correctAnswer: "7",
      acceptedAnswers: ["x=7"],
      steps: ["Iguala argumentos: x^2 = 49.", "Como x es positivo, x = 7."],
      hint: "La condicion x positivo elimina la raiz negativa.",
      reinforcement: exponentialReinforcement("log(x^2)=log(49)", ["log(x^2)=log(25), x positivo"])
    })
  ];
  return choice(templates)();
}

const generatorByTopic = {
  linear: generateLinearQuestion,
  fractional: generateFractionalQuestion,
  literal: generateLiteralQuestion,
  quadratic: generateQuadraticQuestion,
  exponential: generateExponentialQuestion
};

function makeProblem(question) {
  question.questionKind = "problema";
  question.id = idFor(question.topicId, question.difficulty, question.templateId, question.question, question.correctAnswer);
  question.fingerprint = cleanKey(`${question.topicId}|${question.difficulty}|problema|${question.templateId}|${question.question}`);
  return question;
}

export function generateAppliedLinearProblem(difficulty = "dificil") {
  const templates = [
    () => {
      const fixed = rand(8, 18);
      const variable = rand(3, 9);
      const units = rand(6, 16);
      const total = fixed + variable * units;
      return makeProblem(build({
        topicId: "linear",
        difficulty,
        questionKind: "problema",
        templateId: "linear-applied-clinical-kit-supplies",
        subtopic: "Insumos clinicos por kit",
        question: `Una caja clinica tiene ${fixed} insumos base y se agregan ${variable} insumos por cada kit preparado. Si en total hay ${total} insumos, ¿cuantos kits se prepararon?`,
        correctAnswer: String(units),
        acceptedAnswers: withUnits(units, "unidades"),
        steps: [`Modelo: ${fixed} + ${variable}x = ${total}.`, `${variable}x = ${total - fixed}.`, `x = ${units}.`],
        hint: "Separa el cargo fijo del valor variable.",
        unit: "unidades",
        reinforcement: linearReinforcement("insumos base + insumos por kit*x = total", ["10 + 4x = 38"])
      }));
    },
    () => {
      const kg = rand(8, 45);
      const doseKg = choice([5, 10, 12]);
      const total = kg * doseKg;
      return makeProblem(build({
        topicId: "linear",
        difficulty,
        questionKind: "problema",
        templateId: "linear-applied-clinical-dose-by-weight",
        subtopic: "Dosis clinica proporcional al peso",
        question: `En un tratamiento clinico se indica una dosis de ${doseKg} mg/kg. Si la paciente pesa ${kg} kg, ¿cual es la dosis total?`,
        instruction: "Calcula la dosis total. Puedes responder con o sin mg.",
        correctAnswer: String(total),
        acceptedAnswers: withUnits(total, "mg"),
        steps: [`Dosis total = ${kg} * ${doseKg}.`, `Dosis total = ${total} mg.`],
        hint: "La dosis aumenta proporcionalmente al peso.",
        unit: "mg",
        reinforcement: linearReinforcement("D = peso*dosisKg", ["Dosis de paciente: D = 20*8"])
      }));
    },
    () => {
      const total = choice([200, 250, 500, 600]);
      const percent = choice([20, 25, 40, 60]);
      const amount = total * percent / 100;
      return makeProblem(build({
        topicId: "linear",
        difficulty,
        questionKind: "problema",
        templateId: "linear-applied-percentage-administered",
        subtopic: "Porcentaje administrado",
        question: `De una solucion de ${total} mL se administro el ${percent}%. ¿Cuantos mL se administraron?`,
        correctAnswer: String(amount),
        acceptedAnswers: withUnits(amount, "mL"),
        steps: [`${percent}% = ${percent}/100.`, `Administrado = ${total} * ${percent}/100.`, `Administrado = ${amount} mL.`],
        hint: "Transforma el porcentaje en decimal o fraccion.",
        unit: "mL",
        reinforcement: linearReinforcement("porcentaje de un total", ["25% de 400 mL"])
      }));
    },
    () => {
      const workers = rand(2, 6);
      const hours = rand(4, 10);
      const newWorkers = workers * 2;
      const newHours = hours / 2;
      return makeProblem(build({
        topicId: "linear",
        difficulty,
        questionKind: "problema",
        templateId: "linear-applied-inverse-time",
        subtopic: "Proporcionalidad inversa y tiempo",
        question: `${workers} profesionales preparan una sala clinica en ${hours} horas. Si trabajan ${newWorkers} profesionales con igual eficiencia, ¿cuantas horas tardan?`,
        correctAnswer: String(newHours),
        acceptedAnswers: withUnits(newHours, "horas"),
        steps: ["Personas y tiempo son magnitudes inversamente proporcionales.", `${workers} * ${hours} = ${newWorkers} * t.`, `t = ${newHours} horas.`],
        hint: "A mas personas, menos tiempo.",
        unit: "horas",
        reinforcement: linearReinforcement("p1*t1 = p2*t2", ["3 profesionales, 8 h; 6 profesionales, ?"])
      }));
    }
  ];
  return choice(templates)();
}

export function generateAppliedFractionalProblem(difficulty = "dificil") {
  const templates = [
    () => {
      const total = 600;
      const administered = 240;
      const percent = 40;
      const missing = 60;
      return makeProblem(build({
        topicId: "fractional",
        difficulty,
        questionKind: "problema",
        templateId: "fractional-applied-treatment-percent",
        subtopic: "Porcentaje administrado y faltante",
        question: `De un tratamiento de ${total} mL se administran ${administered} mL. Calcula el porcentaje administrado y el porcentaje faltante.`,
        correctAnswer: `${percent}, ${missing}`,
        acceptedAnswers: [`${percent}%,${missing}%`, `${percent},${missing}`, `administrado ${percent}% faltante ${missing}%`],
        steps: [`Administrado = ${administered}/${total} = 0.4 = ${percent}%.`, `Faltante = 100% - ${percent}% = ${missing}%.`],
        hint: "Divide la parte administrada por el total.",
        unit: "%",
        reinforcement: fractionalReinforcement("240/600 = 40%", ["150 de 500 mL", "90 de 300 mL"])
      }));
    },
    () => {
      const denominator = choice([4, 5, 6]);
      const remaining = denominator === 4 ? 18 : denominator === 5 ? 30 : 36;
      const total = remaining * denominator / (denominator - 1);
      const totalText = formatValue(total);
      return makeProblem(build({
        topicId: "fractional",
        difficulty,
        questionKind: "problema",
        templateId: "fractional-applied-capacity-remaining",
        subtopic: "Volumen clinico usado y restante",
        question: `De una solucion preparada se utiliza 1/${denominator} y quedan ${remaining} mL. ¿Cual era el volumen total inicial?`,
        correctAnswer: totalText,
        acceptedAnswers: [...withUnits(totalText, "mL"), `${totalText} litros`, `${String(totalText).replace(".", ",")} mL`, `${String(totalText).replace(".", ",")} litros`],
        steps: [`Queda ${(denominator - 1)}/${denominator} del total.`, `${(denominator - 1)}/${denominator}x = ${remaining}.`, `x = ${remaining} * ${denominator}/${denominator - 1} = ${totalText} mL.`],
        hint: "Lo que queda no es 1/denominador, sino el complemento.",
        unit: "mL",
        reinforcement: fractionalReinforcement("queda fraccion complementaria", ["Se usa 1/5 de una solucion y quedan 30 mL"])
      }));
    },
    () => {
      const dose = choice([120, 180, 240]);
      const parts = choice([3, 4, 6]);
      const each = dose / parts;
      return makeProblem(build({
        topicId: "fractional",
        difficulty,
        questionKind: "problema",
        templateId: "fractional-applied-hourly-fraction",
        subtopic: "Dosis fraccionada por hora",
        question: `Una dosis diaria de ${dose} mg se divide en ${parts} tomas iguales. ¿Cuantos mg corresponden a cada toma?`,
        correctAnswer: String(each),
        acceptedAnswers: withUnits(each, "mg"),
        steps: [`Cada toma es 1/${parts} de la dosis diaria.`, `${dose}/${parts} = ${each} mg.`],
        hint: "Divide la dosis total por la cantidad de tomas.",
        unit: "mg",
        reinforcement: fractionalReinforcement("dosis total / tomas", ["300 mg en 6 tomas"])
      }));
    }
  ];
  return choice(templates)();
}

export function generateAppliedLiteralProblem(difficulty = "dificil") {
  const templates = [
    () => {
      const mass = choice([250, 500, 750]);
      const volume = choice([5, 10, 25]);
      const concentration = mass / volume;
      return makeProblem(build({
        topicId: "literal",
        difficulty,
        questionKind: "problema",
        templateId: "literal-applied-concentration-replace",
        subtopic: "Concentracion masa/volumen",
        question: `concentracion = masa/volumen. Si masa = ${mass} mg y volumen = ${volume} mL, calcula la concentracion.`,
        correctAnswer: String(concentration),
        acceptedAnswers: withUnits(concentration, "mg/mL"),
        steps: [`C = ${mass}/${volume}.`, `C = ${concentration} mg/mL.`],
        hint: "Divide masa por volumen.",
        unit: "mg/mL",
        reinforcement: literalReinforcement("C = m/V", ["500 mg / 10 mL"])
      }));
    },
    () => makeProblem(build({
      topicId: "literal",
      difficulty,
      questionKind: "problema",
      templateId: "literal-applied-volume-from-concentration",
      subtopic: "Volumen desde masa y concentracion",
      question: "volumen = masa / concentracion. ¿Que formula permite calcular el volumen si se conoce masa y concentracion?",
      correctAnswer: "masa/concentracion",
      acceptedAnswers: ["volumen=masa/concentracion", "volumen=masa/C", "V=masa/concentracion", "V=masa/C", "volumen=m/c", "V=m/C", "m/C", "masa/c"],
      steps: ["Desde C = masa/volumen.", "Multiplica por volumen: C*volumen = masa.", "Divide por C: volumen = masa/C."],
      hint: "Recuerda que si concentracion = masa/volumen, entonces volumen = masa/concentracion.",
      unit: "mL",
      reinforcement: literalReinforcement("V = m/C", ["C = D/V. Despeja V"])
    })),
    () => makeProblem(build({
      topicId: "literal",
      difficulty,
      questionKind: "problema",
      templateId: "literal-applied-flow-units",
      subtopic: "Flujo con unidades",
      question: "flujo = volumen / tiempo. Despeja volumen para una infusion.",
      correctAnswer: "flujo*tiempo",
      acceptedAnswers: ["volumen=flujo*tiempo", "F*t", "flujo tiempo"],
      steps: ["Multiplica ambos lados por tiempo.", "volumen = flujo*tiempo."],
      hint: "El tiempo pasa multiplicando.",
      unit: "mL",
      reinforcement: literalReinforcement("F = V/t -> V = F*t", ["v = d/t. Despeja d"])
    }))
  ];
  return choice(templates)();
}

export function generateAppliedQuadraticProblem(difficulty = "dificil") {
  const templates = [
    () => {
      const width = rand(4, 12);
      const extra = rand(3, 8);
      const area = width * (width + extra);
      return makeProblem(build({
        topicId: "quadratic",
        difficulty,
        questionKind: "problema",
        templateId: "quadratic-applied-area",
        subtopic: "Cobertura clinica rectangular",
        question: `Una zona de atencion simulada tiene largo ${extra} unidades mayor que su ancho y area ${area}. ¿Cual es el ancho?`,
        correctAnswer: String(width),
        acceptedAnswers: withUnits(width, "unidades"),
        steps: [`x(x+${extra}) = ${area}.`, `x^2 + ${extra}x - ${area} = 0.`, `La raiz positiva es x = ${width}.`],
        hint: "Descarta la raiz negativa porque es una medida.",
        unit: "unidades",
        reinforcement: quadraticReinforcement("x(x+a)=area", ["x(x+3)=40"])
      }));
    },
    () => makeProblem(build({
      topicId: "quadratic",
      difficulty,
      questionKind: "problema",
      templateId: "quadratic-applied-motion",
      subtopic: "Modelo cuadratico de medicion clinica",
      question: "La variacion de una medicion clinica simulada se modela por h(t) = -t^2 + 6t. ¿En que tiempos alcanza el valor 8?",
      correctAnswer: "2, 4",
      acceptedAnswers: ["t=2,4", "4,2"],
      steps: ["-t^2 + 6t = 8.", "t^2 - 6t + 8 = 0.", "(t-2)(t-4)=0.", "t = 2 o t = 4."],
      hint: "Iguala la altura a 8 y ordena.",
      unit: "s",
      reinforcement: quadraticReinforcement("altura cuadratica", ["-t^2+5t=6"])
    })),
    () => makeProblem(build({
      topicId: "quadratic",
      difficulty,
      questionKind: "problema",
      templateId: "quadratic-applied-performance",
      subtopic: "Modelo cuadratico de rendimiento",
      question: "Un rendimiento se modela con R(x) = -x^2 + 10x. ¿Para que valores de x el rendimiento es 21?",
      correctAnswer: "3, 7",
      acceptedAnswers: ["x=3,7", "7,3"],
      steps: ["-x^2 + 10x = 21.", "x^2 - 10x + 21 = 0.", "(x-3)(x-7)=0.", "x = 3 o x = 7."],
      hint: "Pasa todo a cero.",
      reinforcement: quadraticReinforcement("modelo cuadratico simple", ["-x^2+8x=15"])
    }))
  ];
  return choice(templates)();
}

export function generateAppliedExponentialProblem(difficulty = "dificil") {
  const templates = [
    () => {
      const initial = choice([50, 100, 200]);
      const hours = rand(2, 5);
      const remaining = initial / (2 ** hours);
      return makeProblem(build({
        topicId: "exponential",
        difficulty,
        questionKind: "problema",
        templateId: "exponential-applied-dose-decay",
        subtopic: "Dosis restante por decaimiento",
        question: `Una dosis inicial de ${initial} mg se reduce a la mitad cada hora. ¿Cuantas horas pasan hasta quedar ${remaining} mg?`,
        correctAnswer: String(hours),
        acceptedAnswers: withUnits(hours, "horas"),
        steps: [`Modelo: ${initial}*(1/2)^t = ${remaining}.`, `(1/2)^t = ${remaining / initial}.`, `${remaining / initial} = (1/2)^${hours}.`, `t = ${hours}.`],
        hint: "Divide por la dosis inicial.",
        unit: "horas",
        reinforcement: exponentialReinforcement("decaimiento a la mitad", ["80*(1/2)^t=10"])
      }));
    },
    () => {
      const initial = choice([2, 3, 5]);
      const factor = choice([2, 3]);
      const time = rand(3, 6);
      const final = initial * factor ** time;
      return makeProblem(build({
        topicId: "exponential",
        difficulty,
        questionKind: "problema",
        templateId: "exponential-applied-growth",
        subtopic: "Crecimiento exponencial",
        question: `Una poblacion parte con ${initial} unidades y se multiplica por ${factor} cada periodo. Si llega a ${final}, ¿cuantos periodos pasaron?`,
        correctAnswer: String(time),
        acceptedAnswers: withUnits(time, "periodos"),
        steps: [`${initial}*${factor}^t = ${final}.`, `${factor}^t = ${final / initial}.`, `${final / initial} = ${factor}^${time}.`, `t = ${time}.`],
        hint: "Aisla la potencia.",
        unit: "periodos",
        reinforcement: exponentialReinforcement("crecimiento exponencial", ["3*2^t=24"])
      }));
    },
    () => makeProblem(build({
      topicId: "exponential",
      difficulty,
      questionKind: "problema",
      templateId: "log-applied-concentration-scale",
      subtopic: "Concentracion en escala logaritmica",
      question: "En una escala logaritmica se cumple log(C) = 3. ¿Cual es la concentracion C?",
      correctAnswer: "1000",
      acceptedAnswers: ["C=1000"],
      steps: ["log(C)=3 equivale a C = 10^3.", "C = 1000."],
      hint: "Pasa de forma logaritmica a exponencial.",
      reinforcement: exponentialReinforcement("log(C)=3 -> C=1000", ["log(C)=2"])
    }))
  ];
  return choice(templates)();
}

const appliedGeneratorByTopic = {
  linear: generateAppliedLinearProblem,
  fractional: generateAppliedFractionalProblem,
  literal: generateAppliedLiteralProblem,
  quadratic: generateAppliedQuadraticProblem,
  exponential: generateAppliedExponentialProblem
};

export function generateQuestion(topicId, difficulty = "medio", blockedIds = []) {
  const generator = generatorByTopic[topicId] || generateLinearQuestion;
  const blocked = new Set(blockedIds);

  for (let attempt = 0; attempt < 300; attempt += 1) {
    const question = generator(difficulty);
    if (!blocked.has(question.id) && avoidRecentDuplicates(question) && !isQuestionRepeated(question)) {
      rememberRecentQuestion(question);
      return question;
    }
  }

  const question = generator(difficulty);
  question.id = `${question.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  rememberRecentQuestion(question);
  return question;
}

export function generateAppliedQuestion(topicId, difficulty = "dificil", blockedIds = [], blockedTemplates = []) {
  const generator = appliedGeneratorByTopic[topicId] || generateAppliedLinearProblem;
  const blocked = new Set(blockedIds);
  const templates = new Set(blockedTemplates);

  for (let attempt = 0; attempt < 300; attempt += 1) {
    const question = generator(difficulty);
    if (!blocked.has(question.id) && !templates.has(question.templateId) && avoidRecentDuplicates(question) && !isQuestionRepeated(question)) {
      rememberRecentQuestion(question);
      return question;
    }
  }

  for (let attempt = 0; attempt < 300; attempt += 1) {
    const question = generator(difficulty);
    if (!blocked.has(question.id) && avoidRecentDuplicates(question) && !isQuestionRepeated(question)) {
      rememberRecentQuestion(question);
      return question;
    }
  }

  const question = generator(difficulty);
  question.id = `${question.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  rememberRecentQuestion(question);
  return question;
}

export function generateMixedEvaluation(difficulty = "medio", amount = 5, topicId = "mixed") {
  const usedIds = getUsedQuestions().map((item) => typeof item === "string" ? item : item.id);
  const currentIds = new Set();
  const currentFingerprints = new Set();
  const currentTemplates = new Set();
  const result = [];
  const selectable = topicId === "mixed" ? Object.keys(generatorByTopic) : [topicId];

  while (result.length < amount) {
    const topic = selectable[result.length % selectable.length];
    let question = generateQuestion(topic, difficulty, [...usedIds, ...currentIds]);
    let fingerprint = question.fingerprint || cleanKey(question.question);
    for (let attempt = 0; (currentFingerprints.has(fingerprint) || currentTemplates.has(question.templateId)) && attempt < 300; attempt += 1) {
      question = generateQuestion(topic, difficulty, [...usedIds, ...currentIds]);
      fingerprint = question.fingerprint || cleanKey(question.question);
    }
    if (currentFingerprints.has(fingerprint)) {
      question.question = `${question.question} (variante ${result.length + 1})`;
      question.id = idFor(topic, difficulty, question.templateId, question.question, question.correctAnswer);
      fingerprint = `${fingerprint}-${result.length}`;
    }
    currentIds.add(question.id);
    currentFingerprints.add(fingerprint);
    currentTemplates.add(question.templateId);
    result.push(question);
  }

  return result.sort(() => Math.random() - 0.5);
}

function challengeTopics(focusTopic) {
  const all = Object.keys(generatorByTopic);
  if (!focusTopic || focusTopic === "mixed") return all;
  return [focusTopic, ...all.filter((topic) => topic !== focusTopic)];
}

export function generateGuidedChallengeEvaluation(input = {}) {
  const options = typeof input === "number" ? { amount: input } : input;
  const amount = Number(options.amount || 10);
  const focusTopic = options.focusTopic || "mixed";
  const difficulty = options.difficulty || "dificil";
  const usedIds = getUsedQuestions().map((item) => typeof item === "string" ? item : item.id);
  const currentIds = new Set();
  const currentFingerprints = new Set();
  const currentTemplates = new Set();
  const selectable = challengeTopics(focusTopic);
  const problemCount = Math.ceil(amount * 0.7);
  const exerciseCount = amount - problemCount;
  const plan = [
    ...Array.from({ length: problemCount }, () => "problema"),
    ...Array.from({ length: exerciseCount }, () => "ejercicio")
  ];
  const result = [];

  plan.forEach((kind, index) => {
    const topic = selectable[index % selectable.length];
    const generator = kind === "problema" ? generateAppliedQuestion : generateQuestion;
    let question = kind === "problema"
      ? generator(topic, difficulty, [...usedIds, ...currentIds], [...currentTemplates])
      : generator(topic, difficulty, [...usedIds, ...currentIds]);
    let fingerprint = question.fingerprint || cleanKey(question.question);

    for (let attempt = 0; (currentFingerprints.has(fingerprint) || currentTemplates.has(question.templateId)) && attempt < 300; attempt += 1) {
      question = kind === "problema"
        ? generator(selectable[(index + attempt) % selectable.length], difficulty, [...usedIds, ...currentIds], [...currentTemplates])
        : generator(topic, difficulty, [...usedIds, ...currentIds]);
      fingerprint = question.fingerprint || cleanKey(question.question);
    }

    if (currentFingerprints.has(fingerprint)) {
      question.question = `${question.question} (variante ${index + 1})`;
      question.id = idFor(topic, difficulty, question.templateId, question.question, question.correctAnswer);
      fingerprint = `${fingerprint}-${index}`;
    }

    currentIds.add(question.id);
    currentFingerprints.add(fingerprint);
    currentTemplates.add(question.templateId);
    result.push(question);
  });

  return result.sort(() => Math.random() - 0.5);
}
