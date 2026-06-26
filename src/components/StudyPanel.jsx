import { studyContent } from "../data/studyContent.js";

export function StudyPanel(topics) {
  return `
    <section class="panel">
      <div class="section-head">
        <h2>Estudiar materia</h2>
        <p>Biblioteca breve para repasar antes de practicar o rendir una evaluación.</p>
      </div>
      <div class="responsive-grid study-grid">
        ${topics.map((topic) => {
          const lesson = studyContent[topic.id];
          return `
            <article class="card study-card">
              <div class="card-kicker">${topic.name}</div>
              <h3>Guía rápida</h3>
              <div class="study-section"><h4>Concepto</h4><p>${lesson.concept}</p></div>
              <div class="study-section"><h4>Para qué sirve</h4><p>${lesson.when}</p></div>
              <div class="study-section"><h4>Regla clave</h4><p>${lesson.rule}</p></div>
              <div class="study-section"><h4>Procedimiento</h4><ol>${lesson.procedure.map((step) => `<li>${step}</li>`).join("")}</ol></div>
              <div class="study-section"><h4>Ejemplo</h4><ol>${lesson.example.map((step) => `<li>${step}</li>`).join("")}</ol></div>
              ${lesson.levels ? `<div class="study-section"><h4>Niveles</h4><ul>${lesson.levels.map((item) => `<li>${item}</li>`).join("")}</ul></div>` : ""}
              ${lesson.applied ? `<div class="study-section"><h4>Aplicaciones</h4><ul>${lesson.applied.map((item) => `<li>${item}</li>`).join("")}</ul></div>` : ""}
              <div class="study-section"><h4>Errores comunes</h4><p>${lesson.mistakes}</p></div>
              <div class="study-section"><h4>Consejo</h4><p>${lesson.advice}</p></div>
              <div class="study-section"><h4>Mini práctica</h4><p>${lesson.practice}</p></div>
              <button class="primary-button practice-topic" data-topic="${topic.id}">Practicar este tema</button>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}
