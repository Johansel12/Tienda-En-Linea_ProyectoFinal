const listaPedidosAdmin = document.querySelector('#lista-pedidos');
const avisoPedidosAdmin = document.querySelector('#estado-lista-pedidos');

async function cargarPedidosAdmin() {
  avisoPedidosAdmin.textContent = 'Cargando pedidos…';
  try {
    const pedidos = await apiFetch('/pedidos');
    listaPedidosAdmin.replaceChildren();
    avisoPedidosAdmin.textContent = pedidos.length ? '' : 'Todavía no hay pedidos.';

    for (const pedido of pedidos) {
      const fila = document.createElement('li');
      const etiqueta = document.createElement('label');
      etiqueta.textContent = `Pedido ${pedido._id} · RD$ ${pedido.total.toFixed(2)} · Estado: `;
      const selector = document.createElement('select');
      for (const estado of ['pendiente', 'enviado', 'entregado']) {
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
          avisoPedidosAdmin.textContent = 'Estado actualizado.';
        } catch (error) {
          selector.value = pedido.estado;
          avisoPedidosAdmin.textContent = error.message;
        } finally {
          selector.disabled = false;
        }
      });
      etiqueta.append(selector);
      fila.append(etiqueta);
      listaPedidosAdmin.append(fila);
    }
  } catch (error) {
    avisoPedidosAdmin.textContent = error.message;
  }
}

cargarPedidosAdmin();
