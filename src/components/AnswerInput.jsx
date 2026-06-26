import { MathAnswerInput } from "./MathAnswerInput.jsx";
import { MathKeyboard } from "./MathKeyboard.jsx";
import { WritingHelpPanel } from "./WritingHelpPanel.jsx";

export function AnswerInput({
  idPrefix,
  value = "",
  question = null,
  submitId,
  submitLabel = "Responder",
  placeholder = "Ej: x = 3, 1/2, 45 mg o V = m/C",
  disabled = false
}) {
  return `
    <div class="answer-input" data-answer-prefix="${idPrefix}">
      <input type="hidden" id="${idPrefix}-answer-mode" value="simple" />
      <input type="hidden" id="${idPrefix}-answer" value="${value || ""}" />
      <div class="segmented answer-tabs">
        <button type="button" class="mode-button active" data-answer-mode="simple" data-prefix="${idPrefix}" ${disabled ? "disabled" : ""}>Respuesta simple</button>
        <button type="button" class="mode-button" data-answer-mode="math" data-prefix="${idPrefix}" ${disabled ? "disabled" : ""}>Respuesta matemática</button>
      </div>

      <div class="answer-mode-panel" id="${idPrefix}-simple-panel">
        <input id="${idPrefix}-answer-simple" class="answer-simple-input" value="${value || ""}" ${disabled ? "disabled" : ""} placeholder="${placeholder}" />
      </div>

      <div class="answer-mode-panel" id="${idPrefix}-math-panel" hidden>
        ${MathAnswerInput(idPrefix, "", disabled)}
      </div>

      <p class="answer-preview" id="${idPrefix}-answer-preview" hidden>Se interpretará como: <strong></strong></p>

      <div class="button-row">
        <button type="button" class="secondary-button" data-keyboard-toggle="${idPrefix}" ${disabled ? "disabled" : ""}>Mostrar teclado</button>
        <button type="button" class="secondary-button" data-help-toggle="${idPrefix}">Ver ejemplos para escribir respuestas</button>
        <button type="button" class="secondary-button" data-key-action="clear" data-prefix="${idPrefix}" ${disabled ? "disabled" : ""}>Limpiar</button>
        <button class="primary-button" id="${submitId}" ${disabled ? "disabled" : ""}>${submitLabel}</button>
      </div>

      ${MathKeyboard(idPrefix, disabled)}
      ${WritingHelpPanel(idPrefix, question)}
    </div>
  `;
}
