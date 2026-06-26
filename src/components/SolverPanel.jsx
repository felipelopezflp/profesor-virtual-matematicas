import { AnswerInput } from "./AnswerInput.jsx";

export function SolverPanel(topics, solverQuestion, solverFeedback, customSolve) {
  return `
    <section class="panel">
      <div class="section-head">
        <h2>Resolver ejercicio</h2>
        <p>Escribe un ejercicio simple o practica con una pregunta generada.</p>
      </div>
      <article class="card solver-card">
        <h3>Resolver ejercicio escrito</h3>
        <div class="form-grid solver-grid">
          <label>Ejercicio
            <input id="custom-exercise" value="${customSolve?.input || ""}" placeholder="Ej: 2x + 5 = 15, x^2 + 5x + 6 = 0, log(x)=2" />
          </label>
          <label>Tipo de ejercicio
            <select id="custom-topic">
              <option value="auto">Detectar automáticamente</option>
              ${topics.map((topic) => `<option value="${topic.id}">${topic.name}</option>`).join("")}
            </select>
          </label>
          <button class="primary-button" id="solve-custom">Resolver</button>
        </div>
        ${customSolve ? `
          <div class="feedback ${customSolve.solved ? "ok success-message" : "bad error-message"}">${customSolve.solved ? `Resultado: ${customSolve.answer}` : "No pude resolverlo automáticamente con seguridad."}</div>
          <ol class="steps-list">${customSolve.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
          <button class="secondary-button practice-topic" data-topic="${customSolve.topic || "linear"}">Crear evaluación de ese tema</button>
        ` : ""}
      </article>
      <article class="card">
        <h3>Práctica guiada</h3>
        <div class="form-grid">
          <label>Tema
            <select id="solver-topic">
              ${topics.map((topic) => `<option value="${topic.id}">${topic.name}</option>`).join("")}
            </select>
          </label>
          <label>Dificultad
            <select id="solver-difficulty">
              <option value="base">Base</option>
              <option value="medio">Medio</option>
              <option value="dificil">Difícil</option>
            </select>
          </label>
          <button class="primary-button" id="new-solver-question">Nuevo ejercicio</button>
        </div>
      </article>
      ${solverQuestion ? `
        <article class="card exercise question-card">
          <span class="badge">${solverQuestion.topic} · ${solverQuestion.difficulty === "base" ? "Base" : solverQuestion.difficulty === "dificil" ? "Difícil" : "Medio"}</span>
          <h3>${solverQuestion.question}</h3>
          <p class="hint">Instrucción: ${solverQuestion.instruction || "Resuelve y escribe solo la respuesta final."}</p>
          <p class="hint">Pista: ${solverQuestion.hint}</p>
          <label>Tu respuesta</label>
          ${AnswerInput({
            idPrefix: "solver",
            value: "",
            question: solverQuestion,
            submitId: "check-solver",
            submitLabel: "Corregir"
          })}
          ${solverFeedback ? `<div class="feedback ${solverFeedback.correct ? "ok success-message" : "bad error-message"}">${solverFeedback.message}</div>` : ""}
          <details>
            <summary>Explicación corta</summary>
            <ol>${(solverQuestion.stepsShort || solverQuestion.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
          </details>
          <details>
            <summary>Ver explicación detallada</summary>
            <ol>${(solverQuestion.stepsDetailed || solverQuestion.steps || []).map((step) => `<li>${step}</li>`).join("")}</ol>
          </details>
        </article>
      ` : `<div class="empty">Elige tema y dificultad para generar un ejercicio.</div>`}
    </section>
  `;
}
