// ===== Pantalla de detalle de un producto (producto.html?id=...) =====

const alertaDetalle = document.getElementById('alerta-detalle');
const cajaDetalle = document.getElementById('detalle');
const cargandoDetalle = document.getElementById('cargando-detalle');
const inputCantidad = document.getElementById('detalle-cantidad');
const btnAgregar = document.getElementById('btn-agregar');

let productoActual = null;

function mostrarAlertaDetalle(texto, tipo = 'error') {
  alertaDetalle.textContent = texto;
  alertaDetalle.className = `alerta alerta--${tipo}`;
}

function formatearPrecio(numero) {
  return 'RD$ ' + Number(numero).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Acepta URL completa (https://...) o ruta del servidor (/uploads/foto.jpg)
function urlImagenProducto(imagen) {
  if (!imagen) return '';
  if (/^https?:\/\//.test(imagen)) return imagen;
  return API_URL + (imagen.startsWith('/') ? imagen : '/uploads/' + imagen);
}

function mostrarProducto(producto) {
  productoActual = producto;
  document.title = `${producto.nombre} | Tienda ITLA`;

  const imagen = document.getElementById('detalle-imagen');
  if (producto.imagen) {
    imagen.src = urlImagenProducto(producto.imagen);
    imagen.alt = producto.nombre;
  } else {
    imagen.closest('.detalle__foto').classList.add('detalle__foto--vacia');
    imagen.remove();
  }

  document.getElementById('detalle-categoria').textContent = producto.categoria || 'Sin categoría';
  document.getElementById('detalle-nombre').textContent = producto.nombre;
  document.getElementById('detalle-precio').textContent = formatearPrecio(producto.precio);
  document.getElementById('detalle-descripcion').textContent = producto.descripcion;

  const stock = Number(producto.stock) || 0;
  const textoStock = document.getElementById('detalle-stock');
  if (stock > 0) {
    textoStock.textContent = `Disponibles: ${stock}`;
    inputCantidad.max = stock;
  } else {
    textoStock.textContent = 'Producto agotado';
    textoStock.classList.add('detalle__stock--agotado');
    inputCantidad.disabled = true;
    btnAgregar.disabled = true;
  }

  cargandoDetalle.classList.add('oculto');
  cajaDetalle.classList.remove('oculto');
}

btnAgregar.addEventListener('click', () => {
  if (!productoActual) return;

  const cantidad = parseInt(inputCantidad.value, 10);
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    mostrarAlertaDetalle('Escribe una cantidad de 1 o más.');
    return;
  }

  const resultado = agregarAlCarrito(productoActual, cantidad);
  mostrarAlertaDetalle(resultado.mensaje, resultado.ok ? 'exito' : 'error');
});

async function cargarDetalle() {
  const id = new URLSearchParams(window.location.search).get('id');

  if (!id) {
    cargandoDetalle.classList.add('oculto');
    mostrarAlertaDetalle('No se indicó qué producto mostrar.');
    return;
  }

  try {
    const producto = await apiFetch('/productos/' + encodeURIComponent(id));
    mostrarProducto(producto);
  } catch (error) {
    cargandoDetalle.classList.add('oculto');
    mostrarAlertaDetalle(
      error.status === 404 || error.status === 400
        ? 'Este producto no existe o ya fue eliminado.'
        : 'No se pudo cargar el producto: ' + error.message
    );
  }
}

cargarDetalle();
