# SalvaCursos

Talleres interactivos para entender los temas difíciles. En línea: https://ldr-devx.github.io/Algebra/

- `index.html`: página de inicio (menú de cursos). Logo: `assets/salvavidas.png` (ícono de pestaña: `assets/favicon.png`).
- `algebra.html`: Taller de Álgebra (antes era `index.html`; los enlaces viejos con `#mision` se redirigen solos).
- `calculo.html`: Taller de Cálculo Integral.

# Taller de Álgebra (`algebra.html`)

Misiones interactivas de álgebra (18 misiones) con práctica de 36 ejercicios por misión, más dos repasos y dos exámenes mezclados: "Repaso 1" y "Examen 1" (misiones 1 a 6) y "Repaso 2" y "Examen 2" (misiones 7 a 18, 3 ejercicios por tema; el examen nunca repite preguntas del repaso).

## Cómo usarlo
Abre `index.html` (SalvaCursos) o directamente `algebra.html` con doble clic en cualquier navegador. No necesita internet (salvo las fuentes de Google, que son opcionales) ni instalar nada.
El avance y los XP se guardan en el navegador (localStorage). El botón "Reiniciar todo" del menú los borra.

## Estructura
- `algebra.html`: todo el contenido (textos y estructura) de las 18 misiones.
- `css/styles.css`: estilos.
- `js/`: lógica. Son scripts clásicos que comparten variables; **el orden de carga en `algebra.html` importa**.
  - `00-core.js` utilidades, fracciones exactas, XP, menú, pestañas
  - `10`–`43`: una misión por archivo (funciones, ecuaciones, desigualdades, varios pasos, pendiente, estándar, rectas, orden, exponentes, conjuntos, racionales, compuestas, valor absoluto, sistemas, graficar rectas con tabla (17) y tasa de cambio y modelos (18))
  - `60-practice-banks.js`: generadores de los 36 ejercicios de cada misión (semilla fija: salen siempre los mismos)
  - `61-practice-ui.js`: pantalla de práctica
  - `50-reset.js`: botón de reiniciar
- `build.py`: `python3 build.py` crea `dist/salvacursos.html`, `dist/taller-algebra.html` y `dist/taller-calculo.html` (un archivo por página, enlazados entre sí, para compartir sin carpetas).

# Taller de Cálculo Integral (`calculo.html`)

Los 9 temas de la guía del examen final de Matemática 2 (aplicaciones de la integral): área entre curvas, discos y arandelas, envolventes cilíndricas, secciones transversales, longitud de arco, superficie de revolución, valor promedio y RMS, trabajo y fuerza hidrostática. Cada tema trae un laboratorio interactivo (gráficas 2D que se arrastran y sólidos 3D que se giran), un ejercicio guiado con los problemas de la guía (los 13, con las respuestas de la clave) y una práctica de 36 ejercicios.

- Sin librerías externas: el 3D es un motor propio sobre `<canvas>` (funciona sin internet y con doble clic).
- Las respuestas aceptan expresiones: `32/3`, `4π` o `4pi`, `13π/45`, `155/√2`, `ln(√2+1)`, `1.04e5`, `117 600`.
- Avance y XP propios (`taller-calculo-*` en localStorage), separados de Álgebra.

Estructura en `js/calc/` (scripts clásicos, el orden de carga en `calculo.html` importa):
- `00-core.js` utilidades, evaluador de respuestas, polinomios exactos, XP, menú y pestañas · `01-plot2d.js` gráficas 2D · `02-solid3d.js` motor 3D y sólidos de revolución · `03-guide.js` ejercicios guiados
- `10-area.js` · `20-revolucion.js` (laboratorio compartido) · `21-discos.js` · `22-envolventes.js` · `23-secciones.js` · `30-arco.js` · `31-superficie.js` · `40-promedio.js` · `50-trabajo.js` · `51-hidro.js`
- `60-banks.js` bancos de práctica (reutiliza `js/61-practice-ui.js`) · `99-init.js` arranque

## Para modificar
- Cambiar cantidad o tipo de ejercicios: edita la función `bankXxx` en `60-practice-banks.js` (la lista `prBuild(r, [[cantidad, generador], ...])`).
- Cambiar semilla (otros números): los `prRng(1101)` al final de ese archivo.
- Una misión nueva: añade su `<section>` en `algebra.html`, su pestaña, su entrada en `MENU` y `TABS` (`00-core.js`) y un banco en `BANKS`.
