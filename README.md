# Diseña tu rosario · Godworker Rosaries

[Web de Godworker](https://aguillenpeche.github.io/DisenaTuRosario/) hecha con React y Vite para GitHub Pages.

## Desarrollo

Con Node.js 22.12 o posterior, ejecuta `npm ci`, seguido de `npm run dev`. La aplicación de desarrollo se abre en `/src/`.

- `src/catalogo.mjs` contiene las 21 opciones, el cálculo según las piezas elegidas, la validación y la ficha de pedido. Conserva el orden de las opciones para que los diseños guardados sigan siendo compatibles.
- `src/Rosario.jsx` compone la vista orientativa a partir de las fotos de las piezas.
- `src/Portada.jsx`, `src/UI.jsx`, `src/Configurar.jsx` y `src/main.jsx` contienen la interfaz y la navegación.
- `src/styles.css` contiene los estilos para móvil, tableta y ordenador.
- `media/` incluye las fotografías, el escudo, los fondos y las fuentes alojadas junto a la web.

## Pruebas y publicación

Ejecuta `npm test` y luego `npm run build`. El proceso regenera `index.html` y `admin/index.html` e incorpora los estilos y el código de producción. Sube ambos archivos, los recursos y los cambios de código a la rama principal. GitHub Pages sirve la raíz sin pasos adicionales.

## Pedidos

La web guarda el último diseño en el navegador con la clave `gw-rosario`. Solo recuerda los nuevos datos de envío si la persona marca la casilla correspondiente. Al desmarcarla se retiran los datos guardados bajo `gw-datos`. Se conservan las preferencias y los diseños existentes de la versión anterior.

El comprador revisa la ficha y puede abrir un borrador de correo o copiarla. El taller confirma el pedido y el envío al recibir el mensaje. La web no procesa pagos.


## Precios, escapularios y transporte

En [Administración](https://aguillenpeche.github.io/DisenaTuRosario/admin/) se utiliza la contraseña de Administración de Familias. La sesión solo permanece en memoria. Desde allí se pueden ajustar los tres precios del rosario y el importe unitario de los escapularios. En Envíos se pueden definir varias modalidades, indicar el coste y activar las que estén disponibles. Si no hay ninguna activa, el envío queda por confirmar. Un transporte con precio cero aparece como gratuito.

Los cambios se guardan en un archivo JSON privado. El panel permite descargar una copia y recuperar hasta diez versiones anteriores. El servidor solo publica las tarifas vigentes y los envíos activos. Los importes se calculan en céntimos. La tienda solo prepara el correo con el pedido y su desglose.

- `src/tarifas.mjs` conecta con el servicio del taller. El acceso de escritura se comprueba en el servidor.
- `src/Envios.jsx` y `src/importes.mjs` calculan y presentan subtotales, portes y totales.
- `src/escapulario.jsx` muestra las fotografías y permite seleccionar el número de unidades.
- `src/admin.jsx` y `src/admin.css` contienen el panel del taller.
