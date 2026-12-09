// ===== Carrito guardado en localStorage (lo usan catálogo, detalle y carrito) =====
// Cada item: { productoId, nombre, precio, imagen, stock, cantidad }
// El carrito NO se borra al cerrar sesión (así no se pierde si el cliente vuelve a entrar).

const CLAVE_CARRITO = 'tienda_carrito';

function obtenerCarrito() {
  try {
    const carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
    return Array.isArray(carrito) ? carrito : [];
  } catch (e) {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

// Agrega un producto (el objeto que devuelve GET /productos). Devuelve { ok, mensaje }.
// Uso en el catálogo:  const r = agregarAlCarrito(producto, 1);
function agregarAlCarrito(producto, cantidad = 1) {
  const stock = typeof producto.stock === 'number' ? producto.stock : null;
  const carrito = obtenerCarrito();
  const existente = carrito.find((i) => i.productoId === producto._id);
  const nueva = (existente ? existente.cantidad : 0) + cantidad;

  if (stock !== null && nueva > stock) {
    return { ok: false, mensaje: stock === 0 ? 'Producto agotado' : `Solo hay ${stock} disponible(s)` };
  }

  if (existente) {
    existente.cantidad = nueva;
    existente.stock = stock;
    existente.precio = producto.precio;
  } else {
    carrito.push({
      productoId: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen || '',
      stock,
      cantidad
    });
  }
  guardarCarrito(carrito);
  return { ok: true, mensaje: 'Agregado al carrito' };
}

function totalCarrito() {
  return obtenerCarrito().reduce((suma, i) => suma + i.precio * i.cantidad, 0);
}
