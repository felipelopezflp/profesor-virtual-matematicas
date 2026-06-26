export function Header(activeView, reinforceVisible) {
  const tabs = [
    ["home", "Inicio"],
    ["study", "Estudiar"],
    ["solve", "Resolver"],
    ["evaluation", "Evaluación"],
    ["challenge", "Entrenamiento"],
    ["bank", "Banco"],
    ["reinforce", "Reforzar"],
    ["history", "Historial"],
    ["stats", "Estadísticas"]
  ];

  return `
    <header class="topbar page">
      <div class="brand-block">
        <p class="eyebrow">Certamen III</p>
        <h1>Profesor Virtual de Matemáticas</h1>
      </div>
      <nav class="tabs" aria-label="Navegación principal">
        ${tabs.map(([id, label]) => `
          <button
            class="tab ${activeView === id ? "active" : ""}"
            data-view="${id}"
            ${id === "reinforce" && !reinforceVisible ? "aria-disabled=\"true\"" : ""}
          >${label}</button>
        `).join("")}
      </nav>
    </header>
  `;
}
