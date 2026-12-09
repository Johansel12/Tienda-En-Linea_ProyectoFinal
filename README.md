# Tienda en línea

Proyecto final de Programación Web (Full Stack), con el profesor Luis Soto, ITLA.

Es una tienda en línea donde los clientes pueden ver los productos, agregarlos al carrito y hacer pedidos. También tiene un panel para que el administrador maneje los productos y cambie el estado de los pedidos. El backend lo hicimos con Node.js, Express y MongoDB, y el frontend con HTML, CSS y JavaScript.

## Integrantes

| Nombre | Matrícula | Qué hizo |
|--------|-----------|----------|
| Johansel Beltre de León | 2025-1877 | La base del proyecto y la autenticación: estructura del backend, modelo de usuario, registro, login con JWT, los middlewares que protegen las rutas por rol, las pantallas de login y registro, y el menú que cambia según quién inicia sesión |
| Raynel Idel Luzon Columna | 2025-1433 | Productos y catálogo: modelo de producto, crear, editar y eliminar productos con foto, el buscador, el filtro por categoría y las pantallas del catálogo y del detalle |
| Allan Odalis Sarante Medina | 2023-1321 | Carrito y pedidos: modelo de pedido, crear el pedido calculando el total y descontando el stock, el historial de "Mis pedidos" y la pantalla del carrito |
| Coralia Cruceta De La Cruz | 2025-1891 | Panel de administración y documentación: el panel del admin para productos y pedidos, el cambio de estado de los pedidos, el seed, el README y el informe |

## Qué se necesita

- Node.js (nosotros usamos la versión 18 o más nueva)
- Una base de datos MongoDB, puede ser local o en Atlas

## Cómo correrlo

Entrar a la carpeta del backend e instalar las dependencias:

```bash
cd backend
npm install
```

Después hay que crear el archivo `.env`. Lo más fácil es copiar el `.env.example`, cambiarle el nombre a `.env` y poner los datos de su base de datos:

```
MONGODB_URI=mongodb://127.0.0.1:27017/tienda_en_linea
PORT=3000
JWT_SECRET=cualquier_clave_larga
```

Para levantar el servidor:

```bash
npm run dev
```

Con eso ya se puede abrir http://localhost:3000 en el navegador. El mismo servidor muestra las páginas, así que no hace falta abrir el frontend por separado.

## Usuarios de prueba

Usa una base separada de desarrollo llamada `tienda_pruebas` en la URI del `.env`.
En el mismo archivo agrega `SEED_DB=tienda_pruebas` y define contraseñas distintas de
al menos 12 caracteres en `SEED_ADMIN_PASSWORD` y `SEED_CLIENTE_PASSWORD`.
Desde `backend`, ejecuta `npm run seed` (en PowerShell, `npm.cmd run seed`).
El script crea los usuarios y un producto de demostración en la base de pruebas.
Si repites el comando, conserva los datos y las contraseñas existentes.

| Rol | Email | Contraseña |
|-----|-------|------------|
| Admin | admin-prueba@example.com | La configurada en `SEED_ADMIN_PASSWORD` |
| Cliente | cliente-prueba@example.com | La configurada en `SEED_CLIENTE_PASSWORD` |

Inicia sesión como cliente y crea un pedido desde el carrito. Luego inicia sesión
como administrador, abre `admin.html` y cambia el estado del pedido. El cliente
puede comprobar el cambio entrando nuevamente a **Mis pedidos**.

### Carrito y pedidos (Allan Sarante, 2023-1321)

*Backend*

- `models/Pedido.js`: pedido con usuario (referencia), items (producto, nombre, precio y cantidad), total, estado (pendiente, enviado o entregado) y fecha.
- `POST /pedidos` (cliente): recibe `{ items: [{ producto, cantidad }] }`.
  - El total lo calcula el backend con los precios de la base de datos, no con los que manda el navegador.
  - Descuenta el stock de cada producto. Si no alcanza, responde `400` con un mensaje claro y no se crea el pedido.
  - Si algo falla a mitad del proceso, devuelve el stock ya descontado.
- `GET /pedidos/mis-pedidos` (cliente): devuelve solo los pedidos del usuario que inició sesión, del más nuevo al más viejo.
- Ambas rutas usan `verificarToken` y `verificarRol('cliente')`: `401` sin token y `403` si el rol no corresponde.

*Frontend*

- `carrito.html`: cantidades editables, botón de quitar, total y botón de hacer pedido. El carrito se guarda en `localStorage` (clave `tienda_carrito`) y se conserva al recargar o cerrar sesión. Si cambió el precio o el stock de un producto, el carrito se actualiza solo y avisa. Si no hay sesión, manda al login y luego regresa al carrito.
- `mis-pedidos.html`: historial con fecha, estado, productos y total (solo para clientes).

## Rutas de la API

| Método | Ruta | Para qué sirve | Quién la puede usar |
|--------|------|----------------|---------------------|
| POST | /auth/registro | Crear una cuenta de cliente | Cualquiera |
| POST | /auth/login | Iniciar sesión, devuelve el token | Cualquiera |
| GET | /auth/perfil | Ver los datos del usuario que inició sesión | Con sesión |
| GET | /productos | Ver los productos, se puede buscar con `?buscar=` y filtrar con `?categoria=` | Cualquiera |
| GET | /productos/:id | Ver un producto | Cualquiera |
| POST | /productos | Agregar un producto con foto | Admin |
| PUT | /productos/:id | Editar un producto | Admin |
| DELETE | /productos/:id | Eliminar un producto | Admin |
| POST | /pedidos | Hacer un pedido con lo que hay en el carrito | Cliente |
| GET | /pedidos/mis-pedidos | Ver mis pedidos | Cliente |
| GET | /pedidos | Ver todos los pedidos | Admin |
| PUT | /pedidos/:id/estado | Cambiar el estado de un pedido | Admin |

Para las rutas que piden sesión hay que mandar el token en el header así: `Authorization: Bearer <token>`. Si no se manda, la API responde 401, y si el usuario no tiene el rol correcto responde 403.

## Cómo está organizado

```
backend/
  app.js          arranca el servidor y conecta las rutas
  config/         conexión a MongoDB
  models/         Usuario, Producto y Pedido
  controllers/    la lógica de cada parte
  routes/         las rutas de la API
  middlewares/    verificarToken y verificarRol
  uploads/        las fotos de los productos
  seed.js         datos de prueba
frontend/
  css/            los estilos
  js/             el código de cada pantalla, más api.js y sesion.js que usan todas
  *.html          las pantallas
```

## Notas para el equipo

Para proteger una ruta en el backend se usan los dos middlewares, primero el del token y después el del rol:

```js
router.post('/', verificarToken, verificarRol('admin'), crearProducto);
```

Dentro del controlador ya se puede usar `req.usuario.id` y `req.usuario.rol`. Cuando suban su archivo de rutas, acuérdense de descomentar su línea en `app.js`.

En el frontend, cada página nueva lleva `<header id="nav"></header>` para que salga el menú, y los scripts `js/sesion.js` y `js/api.js`. Si la página es solo para clientes o solo para el admin, se le pone al body `data-proteger="cliente"` o `data-proteger="admin"`, y si alguien entra sin sesión lo manda al login.

Para llamar a la API usen `apiFetch`, que ya manda el token solo:

```js
const productos = await apiFetch('/productos?categoria=ropa');
await apiFetch('/pedidos', { method: 'POST', body: { items } });
```

Las páginas tienen que llamarse `index.html` (catálogo), `carrito.html`, `mis-pedidos.html` y `admin.html`, porque así están puestas en el menú.
