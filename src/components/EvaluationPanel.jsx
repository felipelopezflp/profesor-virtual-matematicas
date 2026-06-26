import { AnswerInput } from "./AnswerInput.jsx";

export function EvaluationPanel(topics, session) {
  const cfg = session.config;
  const current = session.questions[session.currentIndex];
  const progress = session.questions.length ? Math.round(((session.currentIndex + 1) / session.questions.length) * 100) : 0;
  const answered = current ? session.answers[current.id] : null;
  const isChallenge = cfg.mode === "guidedChallenge";
  const kindLabel = current?.questionKind === "problema" ? "Problema aplicado" : "Ejercicio tecnico";

  if (session.finished) {
    const incorrect = session.total - session.score;
    return `
      <section class="panel">
        <div class="section-head">
          <h2>Resultado de la evaluación</h2>
          <p>Revisa tu desempeño y elige cómo continuar.</p>
        </div>
        <div class="stats-grid">
          <article class="card metric highlight"><strong>${session.score}/${session.total}</strong><span>Puntaje final</span></article>
          <article class="card metric"><strong>${session.percent}%</strong><span>Porcentaje</span></article>
          <article class="card metric"><strong>${session.score}</strong><span>Correctas</span></article>
          <article class="card metric"><strong>${incorrect}</strong><span>Incorrectas</span></article>
        </div>
        <article class="card result-card">
          <h3>Tema más débil</h3>
          <p>${session.weakestTopic || "Sin errores detectados."}</p>
          <h3>Recomendación</h3>
          <p>${session.recommendation}</p>
          <div class="button-row">
            <button class="primary-button" id="create-evaluation">Crear otra evaluación</button>
            <button class="secondary-button" data-view="challenge">Nuevo entrenamiento exigente</button>
            <button class="secondary-button" id="go-reinforce">Ir a reforzar</button>
            <button class="secondary-button" data-view="history">Ver historial</button>
          </div>
        </article>
      </section>
    `;
  }

  return `
    <section class="panel">
      <div class="section-head">
        <h2>Evaluación</h2>
        <p>Configura una evaluación o responde la pregunta actual.</p>
      </div>
      <article class="card config-card">
        <div class="form-grid">
          <label>Tema
            <select id="evaluation-topic">
              <option value="mixed" ${cfg.topic === "mixed" ? "selected" : ""}>Todos los temas</option>
              ${topics.map((topic) => `<option value="${topic.id}" ${cfg.topic === topic.id ? "selected" : ""}>${topic.name}</option>`).join("")}
            </select>
          </label>
          <label>Dificultad
            <select id="evaluation-difficulty">
              <option value="base" ${cfg.difficulty === "base" ? "selected" : ""}>Base</option>
              <option value="medio" ${cfg.difficulty === "medio" ? "selected" : ""}>Medio</option>
              <option value="dificil" ${cfg.difficulty === "dificil" ? "selected" : ""}>Difícil</option>
            </select>
          </label>
          <label>Cantidad
            <select id="evaluation-amount">
              ${[5, 10, 15, 20].map((amount) => `<option value="${amount}" ${Number(cfg.amount) === amount ? "selected" : ""}>${amount} preguntas</option>`).join("")}
            </select>
          </label>
          <button class="primary-button" id="create-evaluation">Crear nueva evaluación</button>
          <button class="secondary-button" data-view="challenge">Entrenamiento 70/30</button>
        </div>
        ${isChallenge ? `<p class="hint strong warning-card">Modo exigente: 70% problemas aplicados y 30% ejercicios tecnicos.</p>` : ""}
      </article>
      ${current ? `
        <article class="card exercise question-card">
          <div class="progress-head">
            <span class="badge">Pregunta ${session.currentIndex + 1} de ${session.questions.length}</span>
            <span class="progress-label">${progress}%</span>
          </div>
          <div class="progress progress-bar"><span style="width:${progress}%"></span></div>
          <div class="question-meta">${current.topic} · ${current.difficulty === "base" ? "Base" : current.difficulty === "dificil" ? "Difícil" : "Medio"} · ${kindLabel}</div>
          <h3>${current.question}</h3>
          <p class="hint">Instrucción: ${current.instruction || "resuelve y escribe solo la solución. Puedes usar fracciones, decimales o x =."}</p>
          ${session.showHint ? `<p class="hint strong warning-card">Pista: ${current.hint}</p>` : ""}
          <label>Tu respuesta</label>
          ${AnswerInput({
            idPrefix: "evaluation",
            value: answered?.studentAnswer || "",
            question: current,
            submitId: "answer-current",
            submitLabel: "Responder",
            disabled: Boolean(answered)
          })}
          <div class="button-row">
            <button class="secondary-button" id="show-hint">Ver pista</button>
            <button class="secondary-button" id="next-question">Siguiente</button>
            <button class="danger-button" id="finish-evaluation">Terminar</button>
          </div>
          ${answered ? `
            <div class="feedback ${answered.correct ? "ok success-message" : "bad error-message"}">${answered.feedback}</div>
            <details open>
              <summary>Explicación corta</summary>
              <ol>${(current.stepsShort || current.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
            </details>
            <details>
              <summary>Ver explicación detallada</summary>
              <ol>${(current.stepsDetailed || current.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
            </details>
          ` : ""}
        </article>
      ` : `<div class="empty">Selecciona tema, dificultad y cantidad. Luego presiona “Crear nueva evaluación”.</div>`}
    </section>
  `;
}
