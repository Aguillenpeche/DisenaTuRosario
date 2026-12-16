# Diseña tu rosario · Godworker Rosaries

[Web de Godworker](https://aguillenpeche.github.io/DisenaTuRosario/) hecha con React y Vite para GitHub Pages.

## Desarrollo

Con Node.js 22.12 o posterior, ejecuta `npm ci`, seguido de `npm run dev`. La aplicación de desarrollo se abre en `/src/`.

- `src/catalogo.mjs` contiene las 21 opciones, los precios, la validación y la ficha de pedido. Conserva el orden de las opciones para que los diseños guardados sigan siendo compatibles.
- `src/Rosario.jsx` compone la vista orientativa a partir de las fotos de las piezas.
- `src/Portada.jsx`, `src/UI.jsx`, `src/Configurar.jsx` y `src/main.jsx` contienen la interfaz y la navegación.
- `src/styles.css` contiene los estilos para móvil, tableta y ordenador.
- `media/` incluye las fotografías, el escudo, los fondos y las fuentes alojadas junto a la web.

## Pruebas y publicación

Ejecuta `npm test` y luego `npm run build`. El proceso solo regenera `index.html` en la raíz e incorpora los estilos y el código de producción. Sube ese archivo, los recursos y los cambios de código a la rama principal. GitHub Pages sirve la raíz sin pasos adicionales.

## Pedidos

La web guarda el último diseño en el navegador con la clave `gw-rosario`. Solo recuerda los nuevos datos de envío si la persona marca la casilla correspondiente. Al desmarcarla se retiran los datos guardados bajo `gw-datos`. Se conservan las preferencias y los diseños existentes de la versión anterior.

El comprador revisa la ficha y puede abrir un borrador de correo o copiarla. El taller confirma el pedido y el envío al recibir el mensaje. La web no procesa pagos.
