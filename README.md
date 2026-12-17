# Luz de páramo

**Andrés Sanmartín · Actividad 14 · Creative Sound Experience**

## Abrir el proyecto

Descomprime el ZIP y abre **index.html** en el navegador. Conserva las carpetas css, js y recursos junto al archivo HTML. La experiencia funciona sin internet y sin instalar librerías.

- Mueve el cursor o desliza el dedo sobre el paisaje para abrir paso entre las luces.
- Haz clic o toca sin arrastrar para reunirlas durante 2,6 segundos alrededor del punto elegido.
- Alterna entre Noche y Amanecer. Observa la dirección del vuelo, el brillo y el cambio de velocidad.
- Usa Pausar y Reanudar para controlar la animación. El audio tiene su propio botón y empieza silenciado.
- Con el teclado, selecciona el lienzo con Tab. Las flechas desplazan el punto de interacción, Enter reúne las luces y la barra espaciadora pausa o reanuda. Si el dispositivo tiene activada la preferencia de movimiento reducido, pulsa Reanudar para empezar.

## Dónde está cada parte

- **index.html** une el lienzo, las dos capas del paisaje, el título, el audio y los botones. El atributo defer espera a que se lea el HTML antes de iniciar el script.
- **css/estilos.css** coloca las capas, adapta el diseño a la pantalla y anima la bruma y el destello. Los botones usan transform y transition para subir ligeramente al pasar el cursor.
- **js/luces.js** almacena las 80 luces, calcula sus posiciones, las dibuja y atiende las acciones del usuario.
- **recursos/** incluye dos paisajes generados con IA, un símbolo vectorial, una pista de ambiente sintetizada para la escena y las tipografías Cormorant Garamond y DM Sans con sus licencias.

## Cómo funciona el movimiento

1. **crearLuces()** usa un bucle for para añadir 80 objetos al arreglo luces. Cada objeto tiene un origen, un radio, una fase y un ritmo. La fase hace que los objetos comiencen en distintos puntos de su recorrido.
2. **ajustarLienzo()** usa las dimensiones de la pantalla. Un origen horizontal de 0,5 en una pantalla de 1000 píxeles equivale a 500 píxeles. Guardar el origen como proporción ayuda al cambiar el tamaño de la ventana.
3. **animar()** calcula los segundos transcurridos desde el cuadro anterior. Recorre el arreglo, llama a moverLuz() para cada objeto, dibuja el resultado y pide el próximo cuadro al navegador con requestAnimationFrame().
4. **moverLuz()** usa seno y coseno para oscilar alrededor del origen. Cada luz recorre una fracción del camino hacia su destino en cada cuadro. Por eso se desplaza de forma gradual.
5. **dibujar()** limpia el cuadro anterior y dibuja un círculo con un degradado radial por cada luz. El centro es claro y el borde se vuelve transparente.

## Tres preguntas para entender la interacción

### ¿Por qué se abre un camino?

Al mover el cursor, abrirPaso() guarda sus coordenadas. Para cada luz, dx y dy miden la separación horizontal y vertical entre su destino y el puntero. Math.hypot(dx, dy) calcula la distancia en línea recta.

Por ejemplo, con dx = 30 y dy = 40, la distancia es 50 píxeles. Si el alcance es 155, se cumple distancia < alcance. El programa empuja el destino hacia el borde de esa zona en la misma dirección. Las luces más lejanas mantienen su recorrido.

### ¿Por qué se juntan sin quedar amontonadas?

reunir() guarda el punto del clic y activa un contador de 2,6 segundos. Mientras quede tiempo, cada luz gira a una distancia distinta de ese centro. La condición del encuentro tiene prioridad sobre el puntero. Cuando llega a cero, cada luz vuelve a acercarse a su recorrido habitual.

### ¿Qué cambia al pulsar Amanecer?

cambiarAmbiente(true) guarda el valor deDia y añade la clase deDia al elemento principal. JavaScript multiplica el avance del tiempo por 1,6 y aumenta el recorrido vertical. CSS cambia el fondo, el color del título y la duración de las dos animaciones. Al pausar, cancelAnimationFrame detiene los nuevos cuadros y la clase enPausa detiene las dos animaciones CSS.

## Experimentos para practicar

Haz una copia de js/luces.js antes de probar un cambio. Guarda y recarga el navegador después de cada prueba.

- Cambia **const cantidad = 80** por **const cantidad = 40**. Comprueba qué cambia y cuál es el mínimo de 20 objetos que pide la actividad.
- Cambia **encuentro.segundos = 2.6** por **encuentro.segundos = 5**. Comprueba por qué el remolino dura más sin aumentar la velocidad.
- Cambia el límite **155** de la variable alcance por **85**. Mueve el puntero por el centro y observa cómo se estrecha el camino.
- Prueba **Pausar** durante un remolino. Al reanudar, el tiempo restante continúa desde el mismo punto.

## Bitácora creativa

**Brief previo.** Una obra para la muestra digital ficticia Horizontes, dirigida a jóvenes que exploran paisajes andinos. La propuesta invita a descubrir cómo un gesto transforma una laguna inspirada en El Cajas sin añadir instrucciones largas, puntajes ni cronómetros.

**Decisión de Andrés.** Las luces se alejan para abrir paso y se reúnen con un clic. Se descartó la alternativa en la que seguían al puntero y se dispersaban con el clic.

**Asistencia de IA.** Se utilizó para generar las dos ilustraciones y desarrollar la implementación en HTML, CSS y JavaScript. Los siguientes son los dos prompts de imagen completos. Se conservan en los idiomas originales para documentar las indicaciones de composición.

### Fondo de noche

Ilustra una laguna del páramo de El Cajas de noche, con luna a la derecha y espacio oscuro a la izquierda para el título. Usa azules profundos y reflejos turquesa. Sin texto.
Wide widescreen 16:9 full bleed LANDSCAPE, one compelling atmospheric fine-art gouache background painting for a poetic 2D animated movie. Panoramic Ecuadorian Andean highlands. A vast velvety Prussian blue night sky grading to saturated cobalt and luminous teal near the horizon, hand-painted sweeping faint cloud wisps, scattered natural tiny sparkling stars. A single big perfectly round warm white full moon, approx 11% of the whole image width, centered at x=70% y=29%, detailed painterly subtle lunar markings, rim glowing in a diffused aura above the far ridge. Distinct layers of receding rugged blue Andean crags in silhouette separated by wisps of mist. Emphasize sweeping diagonal mountain slopes which descend into a turquoise valley at x=69%. The still lake's far shore sits about 59 percent down the image. Long glimmering broken brushstrokes of bright silver moonlight reflected on the lagoon under the moon, a clear path of light all the way to the bottom. Frame the LOWER left and LOWER right edges with rich detailed near-black silhouettes of tussocks of long arching golden páramo grass and slender feathery seedheads, dark spiky highland plants, sparse little wildflowers, foreground rocks on the edge of the water, with delicate restrained glints of teal rim light. Moody and calm, a stunning high-contrast pastoral moment. The left 45 percent of the painting is kept visually quiet and shadowy, a close dark slope, perfect negative space. Everything has a sophisticated hand painted, subtly textured screenprint look like a limited-edition vintage landscape travel art print mixed with a lush contemporary animation background, rich nuanced blues. No trees, no people, no animals, no fireflies or bokeh (these will be added in code), no buildings, no letters, no typography, no labels, no logos, no border or panel.

### Amanecer a partir del primer fondo

Conserva el encuadre y las montañas de la laguna. Cambia la noche por un amanecer con luz dorada, nubes de color durazno y un reflejo cálido sobre el agua. Mantén la ladera izquierda en sombra.
Edit this exact illustrated landscape into a glorious sunrise in the very same art style, edges, marks, scale and camera angle. This is the matching second frame of a crossfade, preserve all the landscape silhouettes and foreground shapes as faithfully as possible. No stars, no moon. Put a smaller brilliant golden sun just above the far horizon on the right (at x=70%, y=36%), reflect it directly below in a vertical trail of glitter on the water. Gentle rays of light catch on the peach mist and the tall grasses, contrast a beautiful rose-coral apricot sky and luminous golden clouds with the many layers of dark indigo and atmospheric purple distant mountains; cool, mauve blue and copper water. Keep dark navy shadows on the left. Vivid, dreamy and tranquil. Same resolution, preserve 16:9. No lettering, additional objects, animals or people.


## Actividad 14 · Identidad sonora (Ruta A)

- Se conserva la pista ambiental original `recursos/laguna.mp3`, sintetizada para el proyecto anterior, según su documentación. No se incorporó audio de terceros. La pista original no tiene licencia externa identificada en el README.
- Los dos efectos son síntesis original mediante Web Audio API: un soplo tonal descendente al abrir paso y tres notas ascendentes al reunir las luces. No necesitan archivos ni descargas externas.
- El botón de sonido activa o pausa toda la experiencia sonora; el control de volumen regula la música y efectos. El movimiento tiene su propia pausa.
- `js/sonido.js` crea un AudioContext, un AnalyserNode y un GainNode. La música y los efectos pasan por el analizador y el control de volumen. Los graves (40–250 Hz) cambian el radio de las luces; los medios (250–2500 Hz) modulan su intensidad. CSS usa la variable --pulso-audio para el resplandor del título.
- Los efectos tienen límites de repetición (700 ms al abrir paso y 450 ms al reunir), y no suenan con el audio apagado.
- Para analizar el audio, abre el sitio en GitHub Pages o sirve la carpeta mediante HTTP local (por ejemplo, `python -m http.server 8000`). El protocolo file:// puede impedir que Web Audio analice una pista local.
- Pruebas manuales recomendadas: iniciar en silencio, activar sonido, mover cursor, hacer clic, comparar tamaño/brillo, variar volumen, silenciar y comprobar las animaciones, cambiar de ambiente y probar teclado y pantalla pequeña.
