const formulario = document.getElementById('form-producto');
const listaProductos = document.getElementById('lista-productos');
const alerta = document.getElementById('alerta-admin');
const tituloFormulario = document.getElementById('titulo-formulario');
const btnGuardar = document.getElementById('btn-guardar');
const btnCancelar = document.getElementById('btn-cancelar');

let productoEditando = null;

function mostrarAlerta(mensaje, tipo = 'exito') {
  alerta.textContent = mensaje;
  alerta.className = `alerta alerta--${tipo}`;
}

function limpiarFormulario() {
  formulario.reset();
  productoEditando = null;
  tituloFormulario.textContent = 'Agregar producto';
  btnGuardar.textContent = 'Guardar producto';
  btnCancelar.classList.add('oculto');
}

async function cargarProductos() {
  try {
    const productos = await apiFetch('/productos');

    listaProductos.innerHTML = '';

    if (!productos.length) {
      listaProductos.textContent = 'No hay productos registrados.';
      return;
    }

    productos.forEach(producto => {
      const tarjeta = document.createElement('article');
      tarjeta.className = 'tarjeta';
      tarjeta.style.padding = '1.2rem';

      if (producto.imagen) {
        const imagen = document.createElement('img');
        imagen.src = producto.imagen;
        imagen.alt = producto.nombre;
        imagen.style.maxWidth = '100%';
        imagen.style.height = '150px';
        imagen.style.objectFit = 'contain';
        tarjeta.appendChild(imagen);
      }

      const nombre = document.createElement('h3');
      nombre.textContent = producto.nombre;

      const descripcion = document.createElement('p');
      descripcion.textContent = producto.descripcion;

      const precio = document.createElement('p');
      precio.className = 'precio';
      precio.textContent = `RD$ ${Number(producto.precio).toFixed(2)}`;

      const categoria = document.createElement('p');
      categoria.textContent = `Categoría: ${producto.categoria}`;

      const stock = document.createElement('p');
      stock.textContent = `Stock disponible: ${producto.stock}`;

      const botonEditar = document.createElement('button');
      botonEditar.className = 'btn btn--acento';
      botonEditar.textContent = 'Editar';
      botonEditar.addEventListener('click', () => editarProducto(producto));

      const botonEliminar = document.createElement('button');
      botonEliminar.className = 'btn btn--peligro';
      botonEliminar.textContent = 'Eliminar';
      botonEliminar.addEventListener('click', () => eliminarProducto(producto._id));

      tarjeta.append(
        nombre,
        descripcion,
        precio,
        categoria,
        stock,
        botonEditar,
        botonEliminar
      );

      listaProductos.appendChild(tarjeta);
    });

  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
}

function editarProducto(producto) {
  productoEditando = producto._id;

  document.getElementById('nombre').value = producto.nombre;
  document.getElementById('descripcion').value = producto.descripcion;
  document.getElementById('precio').value = producto.precio;
  document.getElementById('stock').value = producto.stock;
  document.getElementById('categoria').value = producto.categoria;
  document.getElementById('imagen').value = producto.imagen || '';

  tituloFormulario.textContent = 'Editar producto';
  btnGuardar.textContent = 'Actualizar producto';
  btnCancelar.classList.remove('oculto');

  formulario.scrollIntoView({ behavior: 'smooth' });
}

async function eliminarProducto(id) {
  if (!confirm('¿Seguro que deseas eliminar este producto?')) {
    return;
  }

  try {
    await apiFetch(`/productos/${id}`, {
      method: 'DELETE'
    });

    mostrarAlerta('Producto eliminado correctamente.');
    await cargarProductos();

  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const producto = {
    nombre: document.getElementById('nombre').value.trim(),
    descripcion: document.getElementById('descripcion').value.trim(),
    precio: Number(document.getElementById('precio').value),
    stock: Number(document.getElementById('stock').value),
    categoria: document.getElementById('categoria').value.trim(),
    imagen: document.getElementById('imagen').value.trim()
  };

  try {
    if (productoEditando) {
      await apiFetch(`/productos/${productoEditando}`, {
        method: 'PUT',
        body: producto
      });

      mostrarAlerta('Producto actualizado correctamente.');
    } else {
      await apiFetch('/productos', {
        method: 'POST',
        body: producto
      });

      mostrarAlerta('Producto agregado correctamente.');
    }

    limpiarFormulario();
    await cargarProductos();

  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
});

btnCancelar.addEventListener('click', limpiarFormulario);

cargarProductos();