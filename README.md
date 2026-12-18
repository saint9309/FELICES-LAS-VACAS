# Felices las Vacas

Tienda en línea que desarrollamos en equipo para Felices las Vacas. Los clientes pueden consultar el catálogo, armar el carrito y comprar. Desde el panel de administración se gestionan los productos, los precios y el stock.

## Recorrido para entrevistas

[saint9309](https://github.com/saint9309) contribuyó al [registro de usuarios](frontend/src/pages/signUp.js) y a la [confirmación de compra por correo](backend/controllers/itemsController.js). Para seguir esos flujos, revisá las [rutas de la API](backend/routes/routes.js): `POST /api/users` crea la cuenta y `POST /api/shopConfirm` descuenta el stock antes de enviar el detalle del pedido.

La demo de Heroku ya no está disponible. Para probar la confirmación sin instalar dependencias, conectarte a MongoDB ni enviar correos, ejecutá desde la raíz con Node.js 18 o posterior:

```sh
node --test backend/test/confirmBuy.test.js
```

Las pruebas verifican que la compra se confirme una sola vez aunque falte la configuración de correo o falle el envío, y que no se envíe la confirmación si falla la actualización del stock.

## Ejecución local

Necesitás Node.js, npm y una instancia de MongoDB de desarrollo. El cliente usa `node-sass` 4.14.1 y `react-scripts` 3.4.3. Para levantarlo, usá un entorno aislado compatible con esas versiones antiguas, distinto del que uses para las pruebas si hace falta.

1. Creá `backend/.env` con `MONGODB_URI`, `SECRETORKEY` y `PORT`. El cliente espera la API en el puerto `4000`. `HOST` es opcional.
2. En una terminal, desde `backend/`, ejecutá `npm ci` y después `npm start`.
3. Abrí `http://127.0.0.1:4000/api/items`. La API debe responder con la lista de productos, que puede estar vacía.
4. En otra terminal, desde `frontend/`, ejecutá `npm ci` y después `npm start`.
5. Abrí `http://localhost:3000` para ver la tienda.

**Correo opcional.** Para habilitar el envío con Gmail, definí `MAIL_USER` y `MAIL_PASS` en `backend/.env` antes de iniciar el servidor. Si falta cualquiera de las dos, la compra se confirma sin enviar correo. Por defecto, la cuenta de envío también figura como remitente y contacto. Podés personalizarlos con `MAIL_FROM` y `MAIL_CONTACT`, respectivamente.

**Servicios externos.** Los formularios de perfil y dirección consultan una API de provincias en Heroku. El repositorio incluye una [versión en Flask](PyBackend/app.py), pero el cliente no apunta a ella en local. Las integraciones con Google y PayPal también dependen de servicios externos.

## Tecnologías

- **Cliente:** [React](https://es.react.dev/) y [Redux](https://redux.js.org/).
- **Servidor:** [Node.js](https://nodejs.org), [Express](https://expressjs.com), [bcryptjs](https://www.npmjs.com/package/bcryptjs), [jsonwebtoken](https://jwt.io/), Passport y Nodemailer.
- **Datos:** [MongoDB](https://www.mongodb.com) y [Mongoose](https://mongoosejs.com/).
- **Pagos:** PayPal.

## Equipo y agradecimientos

Participaron en el proyecto:

- **Emiliano Ruffini** ([emiruffini](https://github.com/emiruffini)): liderazgo del equipo y documentación.
- **Santiago Chiavellini**
- **Eddy Vega**
- **Larisa Salazar**
- **Ivan Camperchiolli**

Gracias a Fer B por la mentoría y la paciencia, y a Mindhub por la oportunidad de crecer como desarrolladores.

## Licencia

Todos los derechos reservados.

