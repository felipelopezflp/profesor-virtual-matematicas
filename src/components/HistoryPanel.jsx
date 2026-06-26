export function HistoryPanel(evaluations, errors, selectedIndex = null) {
  const selected = Number.isInteger(selectedIndex) ? evaluations[selectedIndex] : null;
  const labelForKind = (kind) => kind === "problema" ? "Problema aplicado" : "Ejercicio tecnico";
  return `
    <section class="panel">
      <div class="section-head">
        <h2>Historial</h2>
        <p>Evaluaciones, respuestas y últimos errores guardados en este navegador.</p>
      </div>
      <article class="card tools-card">
        <div class="button-row">
          <button class="secondary-button" id="export-progress">Exportar progreso</button>
          <button class="secondary-button" id="import-progress">Importar progreso</button>
          <button class="secondary-button" id="reset-used">Limpiar preguntas usadas</button>
          <button class="danger-button" id="clear-history">Borrar historial completo</button>
        </div>
      </article>
      <div class="responsive-grid two">
        <article class="card">
          <h3>Evaluaciones guardadas</h3>
          ${evaluations.length ? `<div class="history-list">${evaluations.map((evaluation, index) => {
            const total = evaluation.total || evaluation.details?.length || 0;
            const score = evaluation.score || 0;
            const percent = total ? Math.round((score / total) * 100) : 0;
            return `
              <div class="history-item">
                <div>
                  <strong>${score}/${total} (${percent}%)</strong>
                  <span>${evaluation.topicLabel || evaluation.topic} · ${evaluation.difficulty === "dificil" ? "Difícil" : "Medio"} · ${new Date(evaluation.date).toLocaleString()}</span>
                  ${evaluation.mode === "guidedChallenge" ? `<small>Entrenamiento exigente: 70% problemas aplicados y 30% ejercicios tecnicos</small>` : ""}
                  <small>${score} correctas · ${total - score} incorrectas · ${evaluation.recommendation || "Sigue practicando de forma focalizada."}</small>
                </div>
                <button class="secondary-button view-history-detail" data-index="${index}">Ver detalle</button>
              </div>
            `;
          }).join("")}</div>` : `<p>No hay evaluaciones guardadas.</p>`}
        </article>
        <article class="card">
          <h3>Últimos errores</h3>
          ${errors.length ? `<div class="history-list">${errors.slice(0, 10).map((error, index) => `
            <div class="history-item">
              <div>
                <strong>${error.topic} · ${labelForKind(error.questionKind)}</strong>
                <span>${error.question}</span>
                <small>Tu respuesta: ${error.studentAnswer || "sin respuesta"} · Correcta: ${error.correctAnswer}</small>
                ${error.needsReinforcement ? `<small>Requiere refuerzo: error repetido en el mismo tema.</small>` : ""}
              </div>
              <button class="secondary-button reinforce-history-error" data-index="${index}">Reforzar este error</button>
            </div>
          `).join("")}</div>` : `<p>Sin errores registrados.</p>`}
        </article>
      </div>
      ${selected ? `
        <article class="card detail-card">
          <h3>Detalle de evaluación</h3>
          ${(selected.details || []).map((detail, index) => `
            <details ${index === 0 ? "open" : ""}>
              <summary>${index + 1}. ${detail.correct ? "Correcta" : "Incorrecta"} · ${labelForKind(detail.questionKind)} · ${detail.question}</summary>
              <p>Respuesta del estudiante: ${detail.studentAnswer || "sin respuesta"}</p>
              <p>Respuesta correcta: ${detail.correctAnswer}</p>
              ${detail.needsReinforcement ? `<p>Requiere refuerzo: error repetido en el mismo tema.</p>` : ""}
              <ol>${(detail.stepsDetailed || detail.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
            </details>
          `).join("")}
        </article>
      ` : ""}
    </section>
  `;
}
