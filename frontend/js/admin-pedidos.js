// ===== Panel admin: lista de todos los pedidos y cambio de estado =====
const listaPedidosAdmin = document.querySelector('#lista-pedidos');
const avisoPedidosAdmin = document.querySelector('#estado-lista-pedidos');

const ESTADOS = ['pendiente', 'enviado', 'entregado'];

function formatoDinero(numero) {
  return 'RD$ ' + Number(numero).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function celda(texto) {
  const td = document.createElement('td');
  if (texto !== undefined) td.textContent = texto;
  return td;
}

function avisar(texto, tipo) {
  avisoPedidosAdmin.textContent = texto;
  avisoPedidosAdmin.className = tipo ? `alerta alerta--${tipo}` : '';
}

async function cargarPedidosAdmin() {
  avisar('Cargando pedidos…');
  try {
    const pedidos = await apiFetch('/pedidos');
    listaPedidosAdmin.replaceChildren();
    avisar(pedidos.length ? '' : 'Todavía no hay pedidos.');

    for (const pedido of pedidos) {
      const fila = document.createElement('tr');

      // Cliente (si se borró la cuenta, el pedido se conserva)
      const tdCliente = celda();
      if (pedido.usuario) {
        const nombre = document.createElement('strong');
        nombre.textContent = pedido.usuario.nombre;
        const email = document.createElement('small');
        email.textContent = pedido.usuario.email;
        tdCliente.append(nombre, document.createElement('br'), email);
      } else {
        tdCliente.textContent = 'Usuario eliminado';
      }

      // Productos del pedido
      const tdProductos = celda();
      const lista = document.createElement('ul');
      lista.className = 'tabla-pedidos__items';
      for (const item of pedido.items || []) {
        const li = document.createElement('li');
        li.textContent = `${item.cantidad} × ${item.nombre}`;
        lista.appendChild(li);
      }
      tdProductos.appendChild(lista);

      // Selector de estado
      const tdEstado = celda();
      const selector = document.createElement('select');
      selector.className = `selector-estado estado--${pedido.estado}`;
      selector.setAttribute('aria-label', 'Estado del pedido');
      for (const estado of ESTADOS) {
        selector.add(new Option(estado, estado));
      }
      selector.value = pedido.estado;
      selector.addEventListener('change', async () => {
        selector.disabled = true;
        try {
          const actualizado = await apiFetch(`/pedidos/${pedido._id}/estado`, {
            method: 'PUT',
            body: { estado: selector.value }
          });
          pedido.estado = actualizado.estado;
          selector.className = `selector-estado estado--${pedido.estado}`;
          avisar('Estado actualizado.', 'exito');
        } catch (error) {
          selector.value = pedido.estado;
          avisar(error.message, 'error');
        } finally {
          selector.disabled = false;
        }
      });
      tdEstado.appendChild(selector);

      fila.append(
        celda(new Date(pedido.fecha).toLocaleString('es-DO')),
        tdCliente,
        tdProductos,
        celda(formatoDinero(pedido.total)),
        tdEstado
      );
      listaPedidosAdmin.appendChild(fila);
    }
  } catch (error) {
    avisar(error.message, 'error');
  }
}

cargarPedidosAdmin();
