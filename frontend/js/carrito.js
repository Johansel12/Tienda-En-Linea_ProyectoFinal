// ===== Pantalla del carrito =====
const contenido = document.getElementById('contenido-carrito');
const mensaje = document.getElementById('mensaje');

function mostrarMensaje(texto, tipo = 'error') {
  mensaje.className = 'alerta alerta--' + tipo;
  mensaje.textContent = texto;
}

function limpiarMensaje() {
  mensaje.className = '';
  mensaje.textContent = '';
}

function formatear(numero) {
  return 'RD$ ' + Number(numero).toFixed(2);
}

// Crea un elemento con clase y texto (textContent: no se inserta HTML)
function el(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function urlImagen(imagen) {
  if (!imagen) return '';
  if (/^https?:\/\//.test(imagen)) return imagen;
  return API_URL + (imagen.startsWith('/') ? imagen : '/uploads/' + imagen);
}

// Actualiza precios y stock con lo que hay en la base de datos y quita lo que ya no existe
async function sincronizarConServidor() {
  const carrito = obtenerCarrito();
  if (carrito.length === 0) return;

  try {
    const productos = await apiFetch('/productos');
    const porId = new Map(productos.map((p) => [p._id, p]));
    const nuevo = [];
    let hayCambios = false;

    for (const item of carrito) {
      const p = porId.get(item.productoId);
      if (!p) { hayCambios = true; continue; }

      const stock = typeof p.stock === 'number' ? p.stock : null;
      let cantidad = item.cantidad;
      if (stock !== null && cantidad > stock) { cantidad = stock; hayCambios = true; }
      if (cantidad < 1) { continue; }
      if (p.precio !== item.precio) hayCambios = true;

      nuevo.push({ ...item, nombre: p.nombre, precio: p.precio, imagen: p.imagen || item.imagen || '', stock, cantidad });
    }

    guardarCarrito(nuevo);
    if (hayCambios) {
      mostrarMensaje('Actualizamos tu carrito porque cambiaron precios o disponibilidad de algunos productos.');
    }
  } catch (e) {
    // Sin conexión con el servidor: se muestra lo guardado
  }
}

function cambiarCantidad(productoId, valor) {
  const carrito = obtenerCarrito();
  const item = carrito.find((i) => i.productoId === productoId);
  if (!item) return;

  let cantidad = parseInt(valor, 10);
  if (!Number.isInteger(cantidad) || cantidad < 1) cantidad = 1;
  if (item.stock !== null && cantidad > item.stock) {
    cantidad = item.stock;
    mostrarMensaje(`Solo hay ${item.stock} disponible(s) de "${item.nombre}"`);
  } else {
    limpiarMensaje();
  }
  item.cantidad = cantidad;
  guardarCarrito(carrito);
  dibujar();
}

function quitarProducto(productoId) {
  guardarCarrito(obtenerCarrito().filter((i) => i.productoId !== productoId));
  limpiarMensaje();
  dibujar();
}

function vaciarCarrito() {
  guardarCarrito([]);
  limpiarMensaje();
  dibujar();
}

function dibujar() {
  const carrito = obtenerCarrito();
  contenido.innerHTML = '';

  if (carrito.length === 0) {
    const vacio = el('div', 'tarjeta');
    vacio.style.padding = '1.5rem';
    vacio.append(el('p', '', 'Tu carrito está vacío.'));
    const enlace = el('a', 'btn btn--primario', 'Ver el catálogo');
    enlace.href = 'index.html';
    vacio.appendChild(enlace);
    contenido.appendChild(vacio);
    return;
  }

  const tabla = el('table', 'tabla-carrito');
  const cabecera = el('thead');
  const filaCab = el('tr');
  ['Producto', 'Precio', 'Cantidad', 'Subtotal', ''].forEach((t) => filaCab.appendChild(el('th', '', t)));
  cabecera.appendChild(filaCab);
  tabla.appendChild(cabecera);

  const cuerpo = el('tbody');
  carrito.forEach((item) => {
    const fila = el('tr');

    const celdaProducto = el('td');
    const caja = el('div', 'carrito__producto');
    if (item.imagen) {
      const foto = el('img', 'carrito__foto');
      foto.src = urlImagen(item.imagen);
      foto.alt = item.nombre;
      caja.appendChild(foto);
    }
    caja.appendChild(el('strong', '', item.nombre));
    celdaProducto.appendChild(caja);

    const celdaCantidad = el('td');
    const entrada = el('input', 'carrito__cantidad');
    entrada.type = 'number';
    entrada.min = 1;
    if (item.stock !== null) entrada.max = item.stock;
    entrada.value = item.cantidad;
    entrada.setAttribute('aria-label', 'Cantidad de ' + item.nombre);
    entrada.addEventListener('change', () => cambiarCantidad(item.productoId, entrada.value));
    celdaCantidad.appendChild(entrada);

    const celdaQuitar = el('td');
    const btnQuitar = el('button', 'btn btn--peligro', 'Quitar');
    btnQuitar.addEventListener('click', () => quitarProducto(item.productoId));
    celdaQuitar.appendChild(btnQuitar);

    fila.append(
      celdaProducto,
      el('td', '', formatear(item.precio)),
      celdaCantidad,
      el('td', '', formatear(item.precio * item.cantidad)),
      celdaQuitar
    );
    cuerpo.appendChild(fila);
  });
  tabla.appendChild(cuerpo);

  const scroll = el('div', 'tabla-scroll');
  scroll.appendChild(tabla);

  const resumen = el('div', 'carrito__resumen');
  resumen.appendChild(el('div', 'carrito__total', 'Total: ' + formatear(totalCarrito())));

  const acciones = el('div', 'carrito__acciones');
  const btnVaciar = el('button', 'btn btn--secundario', 'Vaciar carrito');
  btnVaciar.addEventListener('click', vaciarCarrito);
  const btnPedido = el('button', 'btn btn--primario', 'Hacer pedido');
  btnPedido.id = 'btn-pedido';
  btnPedido.addEventListener('click', hacerPedido);
  acciones.append(btnVaciar, btnPedido);
  resumen.appendChild(acciones);

  contenido.append(scroll, resumen);
}

async function hacerPedido() {
  if (!estaLogueado()) {
    irAlLogin(); // al iniciar sesión regresa al carrito
    return;
  }
  if (esAdmin()) {
    mostrarMensaje('El administrador no hace pedidos. Entra con una cuenta de cliente.');
    return;
  }

  const boton = document.getElementById('btn-pedido');
  boton.disabled = true;
  boton.textContent = 'Enviando...';
  limpiarMensaje();

  try {
    // Solo se manda qué producto y cuántos: el precio y el total los calcula el backend
    const items = obtenerCarrito().map((i) => ({ producto: i.productoId, cantidad: i.cantidad }));
    const pedido = await apiFetch('/pedidos', { method: 'POST', body: { items } });

    guardarCarrito([]);
    dibujar();
    mostrarMensaje(`¡Pedido realizado! Total: ${formatear(pedido.total)}. Puedes verlo en "Mis pedidos".`, 'exito');
  } catch (error) {
    // Ej.: 400 "Stock insuficiente..." → se muestra el mensaje y se actualiza el carrito
    await sincronizarConServidor();
    dibujar();
    mostrarMensaje(error.message);
  }
}

(async () => {
  await sincronizarConServidor();
  dibujar();
})();
