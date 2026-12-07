const listaProductos = document.getElementById('lista-catalogo');
const buscador = document.getElementById('buscador');
const filtroPrecio = document.getElementById('filtro-precio');

let productos = [];

function mostrarProductos() {
  const texto = buscador.value.toLowerCase().trim();
  const filtro = filtroPrecio.value;

  const resultado = productos.filter(producto => {
    const coincideTexto =
      producto.nombre.toLowerCase().includes(texto) ||
      producto.descripcion.toLowerCase().includes(texto);

    let coincidePrecio = true;

    if (filtro === 'bajo') coincidePrecio = producto.precio <= 1000;
    if (filtro === 'medio') coincidePrecio = producto.precio > 1000 && producto.precio <= 5000;
    if (filtro === 'alto') coincidePrecio = producto.precio > 5000;

    return coincideTexto && coincidePrecio;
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

    const nombre = document.createElement('h3');
    nombre.textContent = producto.nombre;

    const descripcion = document.createElement('p');
    descripcion.textContent = producto.descripcion;

    const precio = document.createElement('p');
    precio.className = 'precio';
    precio.textContent = `RD$ ${Number(producto.precio).toFixed(2)}`;

    tarjeta.append(nombre, descripcion, precio);
    listaProductos.appendChild(tarjeta);
  });
}

async function cargarCatalogo() {
  try {
    productos = await apiFetch('/productos');
    mostrarProductos();
  } catch (error) {
    listaProductos.textContent = 'No se pudieron cargar los productos: ' + error.message;
  }
}

buscador.addEventListener('input', mostrarProductos);
filtroPrecio.addEventListener('change', mostrarProductos);

cargarCatalogo();
