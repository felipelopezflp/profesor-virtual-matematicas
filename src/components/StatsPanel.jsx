export function StatsPanel(evaluations, selfTestResult = null) {
  const details = evaluations.flatMap((evaluation) => evaluation.details || []);
  const totalQuestions = details.length;
  const correct = details.filter((detail) => detail.correct).length;
  const incorrect = totalQuestions - correct;
  const average = totalQuestions ? Math.round((correct / totalQuestions) * 100) : 0;
  const kindStats = details.reduce((acc, detail) => {
    const kind = detail.questionKind === "problema" ? "problema" : "ejercicio";
    acc[kind].total += 1;
    if (detail.correct) acc[kind].correct += 1;
    return acc;
  }, {
    problema: { correct: 0, total: 0 },
    ejercicio: { correct: 0, total: 0 }
  });
  const problemPercent = kindStats.problema.total ? Math.round((kindStats.problema.correct / kindStats.problema.total) * 100) : 0;
  const exercisePercent = kindStats.ejercicio.total ? Math.round((kindStats.ejercicio.correct / kindStats.ejercicio.total) * 100) : 0;
  const diagnostic = kindStats.problema.total && kindStats.ejercicio.total && problemPercent < exercisePercent
    ? "Falla mas en comprension de enunciados."
    : "Falla mas en calculo o procedimiento tecnico.";
  const byTopic = {};
  const byDifficulty = {};
  evaluations.forEach((evaluation) => {
    const topic = evaluation.topicLabel || evaluation.topic || "Sin tema";
    byTopic[topic] ||= { correct: 0, total: 0 };
    byTopic[topic].correct += evaluation.score || 0;
    byTopic[topic].total += evaluation.total || 0;
    const difficulty = evaluation.difficulty === "dificil" ? "Difícil" : "Medio";
    byDifficulty[difficulty] ||= { correct: 0, total: 0 };
    byDifficulty[difficulty].correct += evaluation.score || 0;
    byDifficulty[difficulty].total += evaluation.total || 0;
  });
  const topicEntries = Object.entries(byTopic).map(([topic, value]) => ({ topic, percent: value.total ? Math.round((value.correct / value.total) * 100) : 0, ...value }));
  const difficultyEntries = Object.entries(byDifficulty).map(([difficulty, value]) => ({ difficulty, percent: value.total ? Math.round((value.correct / value.total) * 100) : 0, ...value }));
  const best = [...topicEntries].sort((a, b) => b.percent - a.percent)[0];
  const weakest = [...topicEntries].sort((a, b) => a.percent - b.percent)[0];
  const last = evaluations[0];

  return `
    <section class="panel">
      <div class="section-head">
        <h2>Estadísticas</h2>
        <p>Resumen de avance y herramientas de mantenimiento.</p>
      </div>
      <div class="stats-grid">
        <article class="card metric"><strong>${evaluations.length}</strong><span>Total evaluaciones</span></article>
        <article class="card metric"><strong>${totalQuestions}</strong><span>Preguntas respondidas</span></article>
        <article class="card metric highlight"><strong>${average}%</strong><span>Promedio general</span></article>
        <article class="card metric"><strong>${correct}</strong><span>Correctas</span></article>
        <article class="card metric"><strong>${incorrect}</strong><span>Incorrectas</span></article>
        <article class="card metric"><strong>${problemPercent}%</strong><span>Problemas aplicados</span></article>
        <article class="card metric"><strong>${exercisePercent}%</strong><span>Ejercicios tecnicos</span></article>
        <article class="card metric"><strong>${last ? new Date(last.date).toLocaleDateString() : "—"}</strong><span>Última evaluación</span></article>
      </div>
      <div class="responsive-grid two">
        <article class="card">
          <h3>Rendimiento por tema</h3>
          <p><strong>Mejor tema:</strong> ${best ? `${best.topic}: ${best.percent}%` : "Sin datos"}</p>
          <p><strong>Tema más débil:</strong> ${weakest ? `${weakest.topic}: ${weakest.percent}%` : "Sin datos"}</p>
          ${topicEntries.map((entry) => `<div class="bar-row"><span>${entry.topic}</span><div class="progress progress-bar"><span style="width:${entry.percent}%"></span></div><strong>${entry.percent}%</strong></div>`).join("") || "<p>Sin datos todavía.</p>"}
        </article>
        <article class="card">
          <h3>Rendimiento por dificultad</h3>
          ${difficultyEntries.map((entry) => `<div class="bar-row"><span>${entry.difficulty}</span><div class="progress progress-bar"><span style="width:${entry.percent}%"></span></div><strong>${entry.percent}%</strong></div>`).join("") || "<p>Sin datos todavía.</p>"}
          <h3>Rendimiento por tipo</h3>
          <p><strong>Diagnostico:</strong> ${totalQuestions ? diagnostic : "Sin datos suficientes."}</p>
          <div class="bar-row"><span>Problemas aplicados</span><div class="progress progress-bar"><span style="width:${problemPercent}%"></span></div><strong>${kindStats.problema.correct}/${kindStats.problema.total}</strong></div>
          <div class="bar-row"><span>Ejercicios tecnicos</span><div class="progress progress-bar"><span style="width:${exercisePercent}%"></span></div><strong>${kindStats.ejercicio.correct}/${kindStats.ejercicio.total}</strong></div>
          <h3>Herramientas</h3>
          <div class="button-row">
            <button class="secondary-button" id="export-progress">Exportar progreso</button>
            <button class="secondary-button" id="import-progress">Importar progreso</button>
            <button class="secondary-button" id="reset-used">Limpiar preguntas usadas</button>
            <button class="primary-button" id="run-self-tests">Ejecutar prueba interna</button>
          </div>
          ${selfTestResult ? `
            <div class="feedback ${selfTestResult.failed ? "bad error-message" : "ok success-message"}">
              Pruebas ejecutadas: ${selfTestResult.total}. Aprobadas: ${selfTestResult.passed}. Fallidas: ${selfTestResult.failed}.
            </div>
            <ul class="test-list">${selfTestResult.details.map((item) => `<li>${item.ok ? "OK" : "Falla"} · ${item.name}${item.message ? `: ${item.message}` : ""}</li>`).join("")}</ul>
          ` : ""}
        </article>
      </div>
    </section>
  `;
}
