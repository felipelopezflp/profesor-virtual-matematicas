export function ReinforcementPanel(lastError, practiceFeedback = {}) {
  if (!lastError) {
    return `
      <section class="panel">
        <div class="empty reinforce-empty">
          <h2>Reforzar</h2>
          <p>Aquí aparecerá una clase corta cuando tengas una respuesta incorrecta.</p>
        </div>
      </section>
    `;
  }

  const r = lastError.reinforcement || {};
  const practice = r.practice || [];
  return `
    <section class="panel reinforce-panel">
      <div class="section-head">
        <h2>Reforzar este contenido</h2>
        <p>Una clase corta basada en el último error detectado.</p>
      </div>
      <div class="responsive-grid two">
        <article class="card warning-card">
          <div class="card-kicker">Error detectado</div>
          <h3>${lastError.errorType || "Revisión necesaria"}</h3>
          <p>${lastError.feedback || r.errorProbable || "Revisa el desarrollo paso a paso."}</p>
          <div class="answer-compare">
            <div><span>Tu respuesta</span><strong>${lastError.studentAnswer || "Sin respuesta"}</strong></div>
            <div><span>Respuesta correcta</span><strong>${lastError.correctAnswer}</strong></div>
          </div>
        </article>
        <article class="card">
          <div class="card-kicker">${lastError.topic}</div>
          <h3>Pregunta original</h3>
          <p>${lastError.question}</p>
          <h3>Regla clave</h3>
          <p>${r.keyRule || "Usa operaciones inversas y conserva la igualdad."}</p>
        </article>
      </div>
      <article class="card lesson-card">
        <h3>Clase corta</h3>
        <p>${r.shortClass || "Repasa la regla clave del tema y compara cada paso con tu procedimiento."}</p>
      </article>
      <article class="card">
        <h3>Ejemplo similar resuelto</h3>
        <ol class="steps-list">${(r.exampleSteps || [r.example || "Revisa los pasos de la pregunta original."]).map((step) => `<li>${step}</li>`).join("")}</ol>
        <details>
          <summary>Ver explicación detallada</summary>
          <ol>${(lastError.stepsDetailed || lastError.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
        </details>
      </article>
      <article class="card">
        <h3>Práctica de refuerzo</h3>
        ${practice.map((item, index) => `
          <div class="practice-item">
            <p><strong>${index + 1}.</strong> ${item.question || item}</p>
            <label>Tu respuesta
              <div class="answer-row">
                <input class="practice-answer" data-index="${index}" placeholder="Escribe tu respuesta" />
                <button class="secondary-button check-practice" data-index="${index}">Corregir</button>
              </div>
            </label>
            ${practiceFeedback[index] ? `<div class="feedback ${practiceFeedback[index].correct ? "ok success-message" : "bad error-message"}">${practiceFeedback[index].message}</div>` : ""}
          </div>
        `).join("")}
        <div class="button-row">
          <button class="primary-button warning" id="create-reinforcement-evaluation">Crear evaluación de refuerzo</button>
          <button class="secondary-button" id="retry-error">Volver a intentar</button>
        </div>
      </article>
    </section>
  `;
}
