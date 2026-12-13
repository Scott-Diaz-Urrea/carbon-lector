# Tienda de productos de aseo (maqueta)

Catálogo web instalable en el celular. Los pedidos llegan por WhatsApp. No usa servidor,
cuentas ni base de datos. El carrito, el último pedido y los datos de entrega quedan
guardados en el celular de cada cliente.

## Qué hay que cambiar para usarla de verdad

Todo está en **`js/datos.js`**:

1. `TIENDA`: nombre, lema, **número de WhatsApp** (con 56, sin "+"), comunas de despacho
   con su costo y días, lugares de retiro (ferias, casa), formas de pago y monto para el
   despacho gratis. Cuando todo sea real, poner `ejemplo: false`.
2. `PRODUCTOS`: cada producto con su marca, aromas, tamaños y precios. `antes` es el precio
   normal de un tamaño en oferta (muestra "Ahorra $X"). `agotado: true` lo muestra sin dejar
   pedirlo. `MARCAS` define el orden de las marcas destacadas.
3. `PACKS`: combos con precio especial.

## Fotos de los productos

Cada producto tiene un campo `foto` en `js/datos.js`. Para poner una foto real:
1. Guardar la imagen en `img/productos/` (JPG, PNG o WebP, idealmente cuadrada y con fondo blanco),
   por ejemplo `img/productos/omo-liquido-3l.jpg`.
2. En el producto, cambiar `foto: null` por `foto: 'omo-liquido-3l.jpg'`.

Mientras un producto no tenga foto (o si la foto no carga), se muestra un dibujo del envase.

## Probarla

Los módulos no cargan abriendo `index.html` con doble clic. Hay que servir la carpeta:
`python -m http.server 8771` dentro de `tienda-aseo/`, o la vista previa "tienda-aseo".

## Publicarla

Cualquier hosting estático gratuito sirve (GitHub Pages, Netlify). Con la dirección
publicada se genera el código QR para el puesto de la feria.

## Cartel con código QR

`qr/cartel-puesto.pdf` (para imprimir en A5) y `qr/cartel-puesto.png`; `qr/qr-tienda.png` es el
código solo. Apuntan a la dirección publicada de la tienda. Si la dirección cambia, hay que
regenerarlos con `python qr/generar_cartel.py qr <carpeta con segno>` (cambiar `URL` dentro del
script; requiere Pillow y segno). Ahora el número de WhatsApp es de prueba: cambiarlo en `js/datos.js` antes de
usarlo en la feria.
