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

## Agregar temas

Edita `temas.json`: cada línea de `temas` es una lámina. El generador solo crea las que
faltan. Usa personajes **originales**: nada de personajes de películas, series ni marcas.

Al terminar, sube los cambios (`img/laminas/`, `js/catalogo.js` y `generador/catalogo.json`)
para que las láminas queden publicadas.
