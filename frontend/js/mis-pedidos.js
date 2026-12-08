// ===== Historial de pedidos del cliente =====
const listaPedidos = document.getElementById('lista-pedidos');
const mensajePedidos = document.getElementById('mensaje');

function formatear(numero) {
  return 'RD$ ' + Number(numero).toFixed(2);
}

function el(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function dibujarPedidos(pedidos) {
  listaPedidos.innerHTML = '';

  if (pedidos.length === 0) {
    const vacio = el('div', 'tarjeta');
    vacio.style.padding = '1.5rem';
    vacio.append(el('p', '', 'Todavía no has hecho ningún pedido.'));
    const enlace = el('a', 'btn btn--primario', 'Ir al catálogo');
    enlace.href = 'index.html';
    vacio.appendChild(enlace);
    listaPedidos.appendChild(vacio);
    return;
  }

  pedidos.forEach((pedido) => {
    const tarjeta = el('article', 'tarjeta pedido');

    const cabecera = el('div', 'pedido__cabecera');
    cabecera.appendChild(el('span', 'pedido__fecha', new Date(pedido.fecha).toLocaleString('es-DO')));
    cabecera.appendChild(el('span', 'estado estado--' + pedido.estado, pedido.estado));

    const lista = el('ul', 'pedido__lista');
    pedido.items.forEach((item) => {
      const li = el('li');
      li.appendChild(el('span', '', `${item.cantidad} × ${item.nombre}`));
      li.appendChild(el('span', '', formatear(item.precio * item.cantidad)));
      lista.appendChild(li);
    });

    tarjeta.append(cabecera, lista, el('div', 'pedido__total', 'Total: ' + formatear(pedido.total)));
    listaPedidos.appendChild(tarjeta);
  });
}

async function cargarPedidos() {
  try {
    const pedidos = await apiFetch('/pedidos/mis-pedidos');
    dibujarPedidos(pedidos);
  } catch (error) {
    mensajePedidos.className = 'alerta alerta--error';
    mensajePedidos.textContent = 'No se pudieron cargar tus pedidos: ' + error.message;
  }
}

cargarPedidos();
