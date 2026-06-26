export const studyContent = {
  linear: {
    concept: "Una ecuacion de primer grado tiene una incognita elevada a 1 y se resuelve aislando la variable.",
    when: "Sirve para modelar costos, dosis proporcionales, porcentajes, unidades y relaciones directas simples.",
    rule: "Mantener la igualdad: toda operacion hecha en un lado debe aplicarse de forma equivalente al otro.",
    procedure: [
      "Elimina parentesis si aparecen.",
      "Agrupa variables en un lado y numeros en el otro.",
      "Reduce terminos semejantes.",
      "Divide por el coeficiente de la variable.",
      "Verifica reemplazando el resultado."
    ],
    example: ["2x + 5 = 11", "Restamos 5: 2x = 6", "Dividimos por 2: x = 3"],
    levels: [
      "Base: despejes directos como 3x = 18 o x - 4 = 9.",
      "Medio: variables a ambos lados, parentesis simples y fracciones sencillas.",
      "Dificil: parentesis dobles, decimales, unidades y problemas de dosis o porcentaje."
    ],
    applied: [
      "Salud: dosis total = peso * dosis por kg.",
      "Servicios: costo total = fijo + variable * cantidad.",
      "Porcentaje: calcular volumen administrado o faltante."
    ],
    mistakes: "Cambiar signos, distribuir mal parentesis o dividir antes de aislar la variable.",
    advice: "Escribe una linea por operacion y no mezcles distribucion con despeje en el mismo paso.",
    practice: "Empieza con despejes directos, luego resuelve variables a ambos lados y finalmente problemas con unidades."
  },
  fractional: {
    concept: "Una ecuacion fraccionaria incluye la incognita en terminos con denominadores.",
    when: "Aparece en dosis fraccionadas, volumen administrado, porcentajes de tratamiento y repartos por hora.",
    rule: "Multiplica todos los terminos por el m.c.m. de los denominadores.",
    procedure: [
      "Identifica denominadores.",
      "Calcula el m.c.m.",
      "Multiplica cada termino de ambos lados por el m.c.m.",
      "Reduce denominadores.",
      "Resuelve la ecuacion resultante y revisa restricciones si hay denominadores con variable."
    ],
    example: ["x/3 + 2 = 8", "Restamos 2: x/3 = 6", "Multiplicamos por 3: x = 18"],
    levels: [
      "Base: x/2 = 6 o x/3 + 2 = 8.",
      "Medio: dos denominadores y variable en dos fracciones.",
      "Dificil: fracciones con parentesis, tres denominadores y fracciones a ambos lados."
    ],
    applied: [
      "Tratamiento: porcentaje administrado y porcentaje faltante.",
      "Capacidad: se usa una fraccion y queda otra parte.",
      "Farmacia: dosis diaria dividida en tomas iguales."
    ],
    mistakes: "Multiplicar solo una parte de la ecuacion o olvidar aplicar el m.c.m. a ambos lados.",
    advice: "Marca cada termino despues de multiplicarlo por el m.c.m.; si queda uno sin marcar, suele estar el error.",
    practice: "Practica con dos denominadores antes de pasar a parentesis y problemas de volumen."
  },
  literal: {
    concept: "Una ecuacion literal usa varias letras y pide despejar o evaluar una variable especifica.",
    when: "Se usa en formulas de salud, matroneria, obstetricia basica, farmacologia, fisica, quimica y unidades.",
    rule: "Las letras que no son la variable objetivo se tratan como constantes.",
    procedure: [
      "Identifica la variable pedida.",
      "Mueve factores o divisores con operaciones inversas.",
      "Si la variable aparece repetida, agrupa y factoriza.",
      "Conserva unidades y revisa si la respuesta debe ser formula o valor numerico."
    ],
    example: ["v = d/t, despejar d", "Multiplicamos por t: vt = d", "Respuesta: d = vt"],
    levels: [
      "Base: despejes simples como v = d/t o d = m/V.",
      "Medio: reemplazo de valores en dosis, concentracion y flujo.",
      "Dificil: formulas con potencias, raices o variable repetida."
    ],
    applied: [
      "Dosis por peso: D = peso * dosisKg.",
      "Concentracion: C = masa / volumen.",
      "Flujo: F = volumen / tiempo.",
      "Superficie corporal: SC = 0.007184 * peso^0.425 * altura^0.725."
    ],
    mistakes: "Despejar la letra equivocada, perder unidades o no factorizar cuando la variable aparece en dos terminos.",
    advice: "Subraya la variable objetivo y escribe al lado la unidad esperada.",
    practice: "Alterna despejes simbolicos con reemplazo de valores en mg, kg, mL y horas."
  },
  quadratic: {
    concept: "Una ecuacion de segundo grado contiene x^2 y puede tener dos soluciones, una raiz doble o ninguna solucion real.",
    when: "Modela areas, movimiento, rendimiento y situaciones con producto de cantidades variables.",
    rule: "En ax^2 + bx + c = 0, el discriminante es b^2 - 4ac.",
    procedure: [
      "Ordena la ecuacion igualada a cero.",
      "Identifica a, b y c.",
      "Factoriza si es directo.",
      "Si no factoriza, usa discriminante y formula general.",
      "Interpreta si una raiz negativa no tiene sentido en un problema aplicado."
    ],
    example: ["x^2 + 5x + 6 = 0", "(x + 2)(x + 3) = 0", "x = -2 o x = -3"],
    levels: [
      "Base: x^2 - 4 = 0 o x^2 = 25.",
      "Medio: factorizacion, factor comun y raiz doble.",
      "Dificil: ecuaciones no ordenadas, discriminante no cuadrado perfecto y sin solucion real."
    ],
    applied: [
      "Area: ancho y largo de un rectangulo.",
      "Movimiento: altura cuadratica en funcion del tiempo.",
      "Rendimiento: modelo cuadratico simple con dos valores posibles."
    ],
    mistakes: "Olvidar una raiz, usar mal el signo de b o no ordenar antes de aplicar la formula.",
    advice: "Escribe a, b y c antes de calcular; ese paso evita la mayoria de errores.",
    practice: "Resuelve una de factorizacion, una con formula general y una aplicada."
  },
  exponential: {
    concept: "La incognita aparece en el exponente o dentro de un logaritmo.",
    when: "Sirve para crecimiento, decaimiento, dosis restante, concentraciones y escalas logaritmicas.",
    rule: "Si las bases son iguales, se igualan exponentes. Si log(A)=log(B), se igualan argumentos.",
    procedure: [
      "Intenta escribir ambos lados con la misma base.",
      "Convierte bases inversas como 1/a en a^-1.",
      "Aisla la potencia antes de usar logaritmos.",
      "Aplica propiedades de logaritmos: producto, cociente y potencia."
    ],
    example: ["3^(x+1) = 81", "81 = 3^4", "x + 1 = 4", "x = 3"],
    levels: [
      "Base: 3^x = 81, 2^x = 16 o log(x)=2.",
      "Medio: exponentes con desplazamiento y logaritmos con argumentos lineales.",
      "Dificil: bases equivalentes, bases inversas y propiedades de logaritmos."
    ],
    applied: [
      "Dosis restante: decaimiento a la mitad cada hora.",
      "Crecimiento: poblaciones o cultivos que se multiplican por un factor.",
      "Concentracion: interpretacion de log(C)=n."
    ],
    mistakes: "Confundir base con exponente, olvidar aislar la potencia o usar mal propiedades logaritmicas.",
    advice: "Primero pregunta si puedes igualar bases; si no, recien piensa en logaritmos.",
    practice: "Combina potencias directas, logaritmos y un problema de decaimiento."
  }
};
