# Dibujos

`dibujos.js` contiene la lista `L`. Cada dibujo ocupa 120 × 120 y tiene clave, nombre, palabras que lo activan, si cuelga del perchero, color de partida y trazo.

- **Elección:** 1) el elegido a mano; 2) el que corresponda a la palabra que aparece antes en el nombre; 3) el de la categoría (`CAT`); 4) una caja.
- `ESPECIAL`: dibujos que se comprueban primero, porque su expresión es más concreta que otra.
- **Color:** sale del nombre (`COL`). Con tres o más colores, se dibujan varias unidades.
- **Marcas en el trazo:** `@c` color, `@s` sombra, `@l` luz, `@k` tinta y `@w` claro.
- **Añadir uno:** nueva entrada en `L`, apoyada en la base del cuadro. Si cuelga, empieza por `PERCHA` y lleva un 1.
