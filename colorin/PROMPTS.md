# Prompts para crear láminas de Colorín

Colorín no dibuja las láminas: las pinta. Las láminas se crean con un generador de
imágenes (Gemini, Copilot Designer, ChatGPT, etc.) y se agregan con el botón
**Agregar lámina**. La app las limpia sola: deja solo la línea negra, quita fondos
cuadriculados, rellenos de color y ruido de JPG.

Para crear muchas láminas de una vez (con los prompts ya armados, revisión automática y
registro en los libros), usa el generador: ver `generador/LEEME.md`.

Usa siempre personajes **originales**. No uses personajes de películas, series ni
marcas: esas imágenes tienen derechos de autor.

## Prompt base (copiar y completar)

```
Página para colorear infantil, estilo kawaii tierno, de [TEMA].
Línea negra limpia y gruesa, de grosor parejo, sobre fondo blanco sólido.
Sin sombras, sin grises, sin degradados, sin texturas, sin color.
Todas las formas cerradas, sin líneas cortadas, para poder pintar cada parte con un balde de pintura.
Ojos grandes y brillantes, sonrisa amable, formas redondeadas.
Un solo personaje o escena grande, centrado, que ocupe casi toda la hoja.
Fondo con pocos elementos simples (estrellas, corazones, nubes).
Formato cuadrado o vertical, alta resolución, exportar en PNG.
```

## Según la edad (agregar al final del prompt base)

- **2 a 4 años (Para los más peques):** "Muy simple: pocas partes grandes, líneas muy gruesas, sin detalles pequeños, sin fondo."
- **4 a 7 años (Animalitos tiernos):** "Detalle medio: partes medianas, algunos adornos simples alrededor."
- **6 a 10 años (Aventuras y héroes):** "Más detalle: escena con fondo, partes medianas y pequeñas. Superhéroe original inventado, sin logos ni personajes conocidos."
- **7 a 12 años (Mandalas y paisajes):** "Mucho detalle: muchas piezas pequeñas cerradas, patrones repetidos."

## Ideas de temas

Panda abrazando un helado gigante · unicornio bebé sentado rodeado de estrellas ·
dos ranitas amigas sonriendo · paleta de helado y cono con caritas felices y frutas ·
gatito astronauta en la luna · dinosaurio bebé saliendo del huevo · pulpo con burbujas ·
osito con globos · superhéroe niño original volando sobre la ciudad · perrito pug con
bufanda · tortuga con caparazón de flores · búho en una rama con la luna.

## Colorear por números

Pide la lámina **sin números**: cuando Gemini los pone, los reparte sin pensar en cómo
se verá pintada (nubes amarillas, escamas de todos colores). Usa el prompt base y agrega:

```
Lámina para colorear por números, pero SIN NINGÚN NÚMERO dibujado. Zonas cerradas
medianas y grandes, bien separadas, con espacio para escribir un número dentro de
cada una. Solo líneas, sin texto ni leyenda.
```

Los números se ponen después con `python generar.py numerar <lámina>` (ver
`generador/LEEME.md`), eligiendo para cada zona un color de la clave de la app:
1 amarillo, 2 celeste, 3 rosado, 4 naranjo, 5 verde, 6 café, 7 morado, 8 rojo,
9 azul, 10 gris.
