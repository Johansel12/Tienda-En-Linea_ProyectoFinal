const listaProductos = document.getElementById('lista-catalogo');
const buscador = document.getElementById('buscador');
const filtroPrecio = document.getElementById('filtro-precio');
const filtroCategoria = document.getElementById('filtro-categoria');
const alerta = document.getElementById('alerta-catalogo');

let productos = [];

function mostrarAlerta(mensaje, tipo = 'exito') {
  alerta.textContent = mensaje;
  alerta.className = `alerta alerta--${tipo}`;
}

function cargarCategorias() {
  const categorias = [...new Set(
    productos.map(p => p.categoria).filter(Boolean)
  )];

  filtroCategoria.innerHTML = '<option value="">Todas las categorías</option>';

  categorias.forEach(categoria => {
    const opcion = document.createElement('option');
    opcion.value = categoria;
    opcion.textContent = categoria;
    filtroCategoria.appendChild(opcion);
  });
}

function mostrarProductos() {
  const texto = buscador.value.toLowerCase().trim();
  const categoria = filtroCategoria.value;
  const precioMaximo = filtroPrecio.value;

  const resultado = productos.filter(producto => {
    const coincideTexto =
      producto.nombre.toLowerCase().includes(texto) ||
      producto.descripcion.toLowerCase().includes(texto);

    const coincideCategoria =
      !categoria || producto.categoria === categoria;

    const coincidePrecio =
      !precioMaximo || Number(producto.precio) <= Number(precioMaximo);

    return coincideTexto && coincideCategoria && coincidePrecio;
  });

  listaProductos.innerHTML = '';

  if (resultado.length === 0) {
    listaProductos.textContent = 'No se encontraron productos.';
    return;
  }

  resultado.forEach(producto => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta';
    tarjeta.style.padding = '1.3rem';

    if (producto.imagen) {
      const imagen = document.createElement('img');
      imagen.src = producto.imagen;
      imagen.alt = producto.nombre;
      imagen.style.width = '100%';
      imagen.style.height = '160px';
      imagen.style.objectFit = 'contain';

      // La foto lleva al detalle del producto
      const enlaceFoto = document.createElement('a');
      enlaceFoto.href = `producto.html?id=${producto._id}`;
      enlaceFoto.appendChild(imagen);
      tarjeta.appendChild(enlaceFoto);
    }

    // El nombre también lleva al detalle
    const nombre = document.createElement('h3');
    const enlaceNombre = document.createElement('a');
    enlaceNombre.href = `producto.html?id=${producto._id}`;
    enlaceNombre.className = 'tarjeta__enlace';
    enlaceNombre.textContent = producto.nombre;
    nombre.appendChild(enlaceNombre);

    const descripcion = document.createElement('p');
    descripcion.textContent = producto.descripcion;

    const precio = document.createElement('p');
    precio.className = 'precio';
    precio.textContent = `RD$ ${Number(producto.precio).toFixed(2)}`;

    const categoriaTexto = document.createElement('p');
    categoriaTexto.textContent = `Categoría: ${producto.categoria || 'Sin categoría'}`;

    const stock = document.createElement('p');
    stock.textContent = Number(producto.stock) > 0
      ? `Disponibles: ${producto.stock}`
      : 'Producto agotado';

    const boton = document.createElement('button');
    boton.className = 'btn btn--acento';
    boton.textContent = 'Agregar al carrito';
    boton.disabled = Number(producto.stock) <= 0;

    boton.addEventListener('click', () => {
      const resultado = agregarAlCarrito(producto, 1);
      mostrarAlerta(
        resultado.mensaje,
        resultado.ok ? 'exito' : 'error'
      );
    });

    tarjeta.append(
      nombre,
      descripcion,
      precio,
      categoriaTexto,
      stock,
      boton
    );

    listaProductos.appendChild(tarjeta);
  });
}

async function cargarCatalogo() {
  try {
    productos = await apiFetch('/productos');
    cargarCategorias();
    mostrarProductos();
  } catch (error) {
    listaProductos.textContent =
      'No se pudieron cargar los productos: ' + error.message;
  }
}

buscador.addEventListener('input', mostrarProductos);
filtroPrecio.addEventListener('change', mostrarProductos);
filtroCategoria.addEventListener('change', mostrarProductos);

cargarCatalogo();