const keys = [
  "7", "8", "9", "/", "=", "(", ")",
  "4", "5", "6", "*", "×", "÷", ",",
  "1", "2", "3", "+", "-", ".", " ",
  "0", "x", "t", "a", "m", "C", "V",
  "SC", "peso", "altura", "^", "²", "sqrt()", "√",
  "log()", "ln()", "()/()", "\\frac{}{}", "mg", "mL", "L",
  "mg/mL", "mL/h", "h", "horas", "kg", "m²", "%"
];

export function MathKeyboard(idPrefix, disabled = false) {
  return `
    <div class="math-keyboard" id="${idPrefix}-keyboard" hidden>
      <div class="math-key-grid">
        ${keys.map((key) => `<button type="button" class="key-button" data-insert="${key}" ${disabled ? "disabled" : ""}>${key === " " ? "espacio" : key === "\\frac{}{}" ? "fracción" : key}</button>`).join("")}
      </div>
      <div class="button-row compact">
        <button type="button" class="secondary-button" data-key-action="backspace" data-prefix="${idPrefix}" ${disabled ? "disabled" : ""}>Borrar</button>
        <button type="button" class="secondary-button" data-key-action="clear" data-prefix="${idPrefix}" ${disabled ? "disabled" : ""}>Limpiar</button>
        <button type="button" class="primary-button" data-key-action="submit" data-prefix="${idPrefix}" ${disabled ? "disabled" : ""}>Enviar</button>
      </div>
    </div>
  `;
}
