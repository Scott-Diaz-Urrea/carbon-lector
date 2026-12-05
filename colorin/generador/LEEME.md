# Generador de láminas de Colorín

Crea láminas para los libros a partir de `temas.json`, las limpia (línea negra sobre
blanco), revisa que se puedan pintar con el balde y las agrega a la app.

Necesita Python con Pillow y numpy (`pip install pillow numpy`; `scipy` es opcional
y hace la revisión más rápida). Todos los comandos se ejecutan en esta carpeta.

## Opción A: con tu cuenta de Gemini (sin clave, sin costo)

1. Crea la lista de prompts:
   ```
   python generar.py prompts
   ```
   Se crea `prompts.txt`, con un prompt y un NOMBRE por cada lámina pendiente.
   (Para un solo libro: `python generar.py prompts --libro tiernos`.)
2. Pega cada prompt en gemini.google.com, descarga la imagen y guárdala como
   `entrada/<libro>/<NOMBRE>.png` (sirve PNG o JPG).
3. Agrega las láminas a los libros:
   ```
   python generar.py procesar
   ```
   Las que pasan la revisión quedan en `../img/laminas/<libro>/` y aparecen en la app.
   Las que tienen líneas abiertas quedan en `revisar/` con el motivo: regenérala, o si
   se ve bien, agrégala igual con `python generar.py procesar --forzar`.

## Opción B: automático, con una clave de API

1. Con tu misma cuenta de Google, crea una clave en https://aistudio.google.com/apikey
   (la generación de imágenes por API puede pedir activar facturación; cada imagen
   cuesta poco, revisa el precio vigente en esa página).
2. Crea el archivo `.env` en esta carpeta con:
   ```
   GEMINI_API_KEY=tu-clave
   ```
   (O `OPENAI_API_KEY=...` y `--proveedor openai`.) El `.env` nunca se sube a git.
3. Genera, por ejemplo 3 láminas por libro:
   ```
   python generar.py generar --cantidad 3
   python generar.py generar --libro tiernos aventuras
   ```
   Si el servicio dice que el modelo no existe, prueba otro: `--modelo gemini-2.5-flash-image`.

## Otros comandos

- `python generar.py estado`: láminas listas y pendientes por libro.
- `python generar.py generar --simular`: prueba todo sin internet (no lo publiques: usa láminas existentes).
- `python generar.py procesar --solo-revisar imagen.png`: revisa una imagen sin agregarla.
- `--nivel 0..100` en procesar/generar: más alto limpia más (útil si quedan manchas).

## Colorear por números

Las láminas de este libro se piden a Gemini **sin números** (ya está así en el prompt) y
los números se ponen después, zona por zona, para que el dibujo pintado se vea bien:

1. Procésala como cualquier otra (`python generar.py procesar`).
2. Crea el mapa de zonas:
   ```
   python generar.py numerar <nombre-de-la-lamina>
   ```
   Se crean `numerar/<nombre>_zonas.png` (cada zona con su número de zona en rojo) y
   `numerar/<nombre>.json`.
3. Llena el `.json`: en `"zonas"`, cada número de zona con el número de color que debe
   llevar (`"12": 4` = la zona 12 se pinta naranjo); en `"sin_numero"`, las zonas que
   quedan en blanco (ojos, brillos, nubes). Clave: 1 amarillo, 2 celeste, 3 rosado,
   4 naranjo, 5 verde, 6 café, 7 morado, 8 rojo, 9 azul, 10 gris. (Claude puede hacer
   este paso: pídele "numera la lámina X".)
4. Vuelve a ejecutar `python generar.py numerar <nombre>`: crea `numerar/<nombre>_vista.png`,
   la lámina pintada con la clave (lo que falta asignar sale en magenta), y publica la
   lámina con los números escritos. Las zonas muy chicas quedan sin número, para pintar libre.

`numerar/` guarda la versión sin números y el mapa de cada lámina, así se puede cambiar
un color y volver a publicar. Necesita `scipy` (`pip install scipy`).

## Agregar temas

Edita `temas.json`: cada línea de `temas` es una lámina. El generador solo crea las que
faltan. Usa personajes **originales**: nada de personajes de películas, series ni marcas.

Al terminar, sube los cambios (`img/laminas/`, `js/catalogo.js` y `generador/catalogo.json`)
para que las láminas queden publicadas.
