# Tienda de productos de aseo (maqueta)

Catálogo web instalable en el celular. Los pedidos llegan por WhatsApp. No usa servidor,
cuentas ni base de datos. El carrito, el último pedido y los datos de entrega quedan
guardados en el celular de cada cliente.

## Qué hay que cambiar para usarla de verdad

Todo está en **`js/datos.js`**:

1. `TIENDA`: nombre, lema, **número de WhatsApp** (con 56, sin "+"), comunas de despacho
   con su costo y días, lugares de retiro (ferias, casa), formas de pago y monto para el
   despacho gratis. Cuando todo sea real, poner `ejemplo: false`.
2. `PRODUCTOS`: cada producto con sus aromas, tamaños y precios. `relleno` es el precio si
   el cliente trae su envase (`null` si ese tamaño no se rellena). `agotado: true` lo
   muestra sin dejar pedirlo.
3. `PACKS`: combos con precio especial.

Los dibujos de envases son provisorios. Cuando haya fotos reales se reemplazan.

## Probarla

Los módulos no cargan abriendo `index.html` con doble clic. Hay que servir la carpeta:
`python -m http.server 8771` dentro de `tienda-aseo/`, o la vista previa "tienda-aseo".

## Publicarla

Cualquier hosting estático gratuito sirve (GitHub Pages, Netlify). Con la dirección
publicada se genera el código QR para el puesto de la feria.

## Cartel con código QR

`qr/cartel-puesto.pdf` (para imprimir en A5) y `qr/cartel-puesto.png`; `qr/qr-tienda.png` es el
código solo. Apuntan a la dirección publicada de la tienda. Si la dirección cambia, hay que
regenerarlos. Ahora el número de WhatsApp es de prueba: cambiarlo en `js/datos.js` antes de
usarlo en la feria.
