function difficultyLabel(value) {
  if (value === "base") return "Base";
  if (value === "dificil") return "Difícil";
  return "Medio";
}

function focusLabel(question) {
  const text = `${question.subtopic || ""} ${question.question || ""} ${question.unit || ""}`.toLowerCase();
  if (text.includes("matron") || text.includes("obstetric")) return "matronería/obstetricia";
  if (text.includes("dosis") || text.includes("mg") || text.includes("farm")) return "farmacología";
  if (text.includes("concentr") || text.includes("volumen") || text.includes("ml")) return "salud";
  if (question.questionKind === "problema") return "salud";
  return "técnico";
}

export function ExerciseBankPanel(topics, bank) {
  const cfg = bank || { topic: "mixed", difficulty: "medio", type: "todos", questions: [] };
  return `
    <section class="panel">
      <div class="section-head">
        <h2>Banco de ejercicios</h2>
        <p>Revisa ejercicios completos antes de usarlos en práctica o evaluación.</p>
      </div>
      <article class="card config-card">
        <div class="form-grid">
          <label>Tema
            <select id="bank-topic">
              <option value="mixed" ${cfg.topic === "mixed" ? "selected" : ""}>Todos los temas</option>
              ${topics.map((topic) => `<option value="${topic.id}" ${cfg.topic === topic.id ? "selected" : ""}>${topic.name}</option>`).join("")}
            </select>
          </label>
          <label>Nivel
            <select id="bank-difficulty">
              <option value="base" ${cfg.difficulty === "base" ? "selected" : ""}>Base</option>
              <option value="medio" ${cfg.difficulty === "medio" ? "selected" : ""}>Medio</option>
              <option value="dificil" ${cfg.difficulty === "dificil" ? "selected" : ""}>Difícil</option>
            </select>
          </label>
          <label>Tipo
            <select id="bank-type">
              <option value="todos" ${cfg.type === "todos" ? "selected" : ""}>Todos</option>
              <option value="aplicado" ${cfg.type === "aplicado" ? "selected" : ""}>Aplicado</option>
              <option value="tecnico" ${cfg.type === "tecnico" ? "selected" : ""}>Técnico</option>
            </select>
          </label>
          <button class="primary-button" id="generate-bank-list">Generar listado</button>
        </div>
      </article>
      <div class="history-list">
        ${(cfg.questions || []).map((question, index) => `
          <article class="card exercise question-card">
            <div class="question-meta">
              ${question.topic} · ${difficultyLabel(question.difficulty)} · ${question.questionKind === "problema" ? "Aplicado" : "Técnico"} · ${focusLabel(question)}
            </div>
            <h3>${index + 1}. ${question.question}</h3>
            <p class="hint">Instrucción: ${question.instruction || "Resuelve y escribe la respuesta final."}</p>
            <p><strong>Respuesta correcta:</strong> ${question.correctAnswer}${question.unit ? ` ${question.unit}` : ""}</p>
            <details open>
              <summary>Explicación corta</summary>
              <ol>${(question.stepsShort || question.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
            </details>
            <div class="button-row">
              <button class="secondary-button send-bank-question" data-question-id="${question.id}">Enviar a práctica</button>
            </div>
          </article>
        `).join("") || `<div class="empty">Selecciona filtros y presiona “Generar listado”.</div>`}
      </div>
    </section>
  `;
}
