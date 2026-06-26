export function MathAnswerInput(idPrefix, value = "", disabled = false) {
  return `
    <div class="math-answer-field">
      <math-field
        id="${idPrefix}-answer-math"
        class="math-field"
        virtual-keyboard-mode="manual"
        smart-fence
        ${disabled ? "disabled" : ""}
      >${value || ""}</math-field>
      <textarea
        id="${idPrefix}-answer-math-fallback"
        class="math-fallback"
        ${disabled ? "disabled" : ""}
        placeholder="También puedes escribir LaTeX: x=\\frac{3+\\sqrt{17}}{4}"
      >${value || ""}</textarea>
    </div>
  `;
}
