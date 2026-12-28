# Funcionamiento

- `index.html`: estructura. `estilo.css`: aspecto. `dibujos.js`: objetos. `escena.js`: calle, hora y papel de regalo. `datos.js`: conexión con la hoja. `fichas.js`: ventana, precios, deseos y regalos. `app.js`: pantallas y arranque. `sw.js` y `manifest.json`: instalación, uso sin cobertura y recepción de enlaces compartidos.
- **Guardado:** primero en el dispositivo y después en la hoja. Sin cobertura queda en cola. Si dos dispositivos cambian la misma ficha, gana el último en enviar.
- **Hoja:** pestañas «Deseos», «Precios» y «Regalos», una fila por ficha. Las columnas se localizan por su cabecera: se pueden mover, no renombrar. Todo se guarda como texto; los precios, con punto decimal.

## Deseos

- Niveles: Prioritario (escaparate), Conveniente (perchero) y ¿Capricho? (cesto). La hoja sigue guardando «No prioritario» y «Aleatorio»: `NOMBRE`, en `fichas.js`, solo cambia lo que se lee.
- Se mueven desde la ficha, con «Ordenar» y tocando el objeto, o arrastrando en el ordenador. `mueve` renumera la columna «Orden» del nivel.
- «Prestado» y «Regalo» no suman en los totales ni en «¿Qué puedo permitirme?».
- **¿Qué puedo permitirme?:** recorre la lista por prioridad y añade cada cosa si cabe en lo que queda. Indica lo que no tiene precio.
- **Repasar:** propone lo que lleva 90 días (`REPASO`) sin repasar.
- «Sacar algo al azar» abre un deseo cualquiera del cesto.
- Borrar, mover y descartar se pueden deshacer durante 8 segundos.
- «Foto» guarda una dirección `https://` o `dibujo:clave`, el dibujo elegido a mano.
- «Ya lo tengo» y «Ya no lo quiero» pasan la ficha al historial, de donde se puede recuperar.

## Precios

- Cada precio guarda tienda, fecha, enlace y nota, y sirve para deseos y regalos («ID artículo»).
- Precio actual: el más barato entre los últimos anotados de cada tienda. El mínimo visto se muestra aparte.
- Sin enlace, la ficha ofrece «Buscar en Amazon»: abre la búsqueda en el navegador. La aplicación no lee Amazon.
- «En precio»: el actual es igual o inferior al objetivo.
- `leer_` consulta la página de la tienda y toma nombre, foto y precio de los datos `schema.org/Product` o de las etiquetas `og:` y `product:`. Si no están, o la moneda no es el euro, no devuelve precio. Muchas tiendas grandes bloquean la lectura.

## Regalos

- Agrupados por persona, por fecha más próxima. Estados: Idea, Buscando, Comprado y Entregado.
- «Entregado» lo pasa a «Ya hechos», con precio y qué tal ha gustado. Al apuntar otro para la misma persona, avisa de lo ya regalado.

- Con fecha futura, «Recordármelo en Google Calendar» abre un evento ya relleno dos semanas antes. Lo guarda el usuario.

## Lista compartida

El enlace lleva la lista comprimida tras `#lista=`. No pasa por la hoja: es una copia fija del momento.

## Seguridad

- El script solo alcanza su hoja (`spreadsheets.currentonly`) y puede consultar webs externas (`script.external_request`).
- Con la clave se lee y se escribe todo. Quien tenga el enlace personal puede leer y cambiar los datos. Para anularlo, borrar la propiedad CLAVE, ejecutar `preparar` y después `verEnlace`.
- Sin clave no se obtiene ningún dato.
