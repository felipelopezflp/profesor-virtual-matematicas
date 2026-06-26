const helpItems = [
  ["Fracción simple", "3 sobre 4", "3/4"],
  ["Fracción con operación arriba", "x + 5 sobre 3", "(x + 5)/3"],
  ["Fracción con operación abajo", "20 sobre x - 2", "20/(x - 2)"],
  ["Fracción completa", "2x + 1 sobre x - 4", "(2x + 1)/(x - 4)"],
  ["Fórmula clínica", "V = m sobre C", "V = m/C"],
  ["Despeje literal largo", "b = (4r - 3rs + 2s^2) sobre (5s + 1)", "b = (4r - 3rs + 2s^2)/(5s + 1)"],
  ["Raíz en ecuación cuadrática", "x = (5 + raíz de 21) sobre 2", "x = (5 + sqrt(21))/2"],
  ["Potencias", "x elevado a 2", "x^2"],
  ["Logaritmos", "log(x) + log(3) = log(24)", "log(x) + log(3) = log(24)"],
  ["Unidades clínicas", "45 mg, 100 mg/mL, 43,2 mL, 2 h", "45 mg | 100 mg/mL | 43,2 mL | 2 h"]
];

function priorityFor(question) {
  const topic = `${question?.topic || ""} ${question?.subtopic || ""}`.toLowerCase();
  if (topic.includes("fraccion")) return ["Fracción"];
  if (topic.includes("literal")) return ["Fórmula", "Despeje"];
  if (topic.includes("segundo")) return ["Raíz", "Potencias"];
  if (topic.includes("exponencial") || topic.includes("log")) return ["Logaritmos", "Potencias"];
  if ((question?.questionKind || "") === "problema") return ["Unidades", "Fórmula"];
  return [];
}

export function WritingHelpPanel(idPrefix, question) {
  const priorities = priorityFor(question);
  const sorted = [...helpItems].sort((a, b) => {
    const aa = priorities.some((item) => a[0].includes(item)) ? -1 : 0;
    const bb = priorities.some((item) => b[0].includes(item)) ? -1 : 0;
    return aa - bb;
  });

  return `
    <div class="writing-help-panel" id="${idPrefix}-writing-help" hidden>
      <div class="help-card">
        <div class="section-head inline">
          <div>
            <h3>Ayuda para escribir respuestas matemáticas</h3>
            <p>Estos ejemplos muestran cómo escribir respuestas en la app. No son la solución del ejercicio actual.</p>
          </div>
          <button type="button" class="secondary-button" data-help-close="${idPrefix}">Cerrar</button>
        </div>
        <div class="help-grid">
          ${sorted.map(([title, visual, writing]) => `
            <article class="help-example">
              <h4>${title}</h4>
              <p><strong>Visual:</strong> ${visual}</p>
              <p><strong>Escritura:</strong> <code>${writing}</code></p>
            </article>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}
