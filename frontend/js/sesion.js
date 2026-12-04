// ===== Sesión, protección de páginas y navegación según el rol =====
// Cada página incluye este archivo y api.js:
//   <script src="js/sesion.js"></script>
//   <script src="js/api.js"></script>
//
// Para proteger una página se pone un atributo en el <body>:
//   <body data-proteger="sesion">   → cualquier usuario con sesión
//   <body data-proteger="cliente">  → solo clientes
//   <body data-proteger="admin">    → solo administradores
// Sin el atributo, la página es pública.
// La navegación se dibuja sola dentro de <header id="nav"></header>.

const CLAVE_TOKEN = 'tienda_token';
const CLAVE_USUARIO = 'tienda_usuario';

function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_TOKEN, token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

function obtenerUsuario() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIO));
  } catch (e) {
    return null;
  }
}

// Lee la fecha de vencimiento que viene dentro del token (sin verificar la firma;
// la verificación real la hace el backend)
function tokenVencido(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return !payload.exp || payload.exp * 1000 < Date.now();
  } catch (e) {
    return true;
  }
}

function estaLogueado() {
  const token = obtenerToken();
  if (!token || !obtenerUsuario()) return false;
  if (tokenVencido(token)) {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
    return false;
  }
  return true;
}

function esAdmin() {
  const usuario = obtenerUsuario();
  return estaLogueado() && usuario.rol === 'admin';
}

// Cierra sesión. Si "volverDespues" es true, después del login regresa a esta página.
// Nota: el carrito (localStorage del integrante 3) NO se borra aquí.
function cerrarSesion(volverDespues = false) {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
  if (volverDespues) {
    irAlLogin();
  } else {
    window.location.href = 'login.html';
  }
}

function irAlLogin() {
  const actual = window.location.pathname.split('/').pop() + window.location.search;
  window.location.href = 'login.html?volver=' + encodeURIComponent(actual);
}

// Página de inicio según el rol
function paginaInicio(rol) {
  return rol === 'admin' ? 'admin.html' : 'index.html';
}

// Revisa el atributo data-proteger del <body> y redirige si hace falta
function protegerPagina() {
  const requisito = document.body.dataset.proteger;
  if (!requisito) return true;

  if (!estaLogueado()) {
    irAlLogin(); // sin sesión → al login
    return false;
  }

  const usuario = obtenerUsuario();
  if (requisito !== 'sesion' && usuario.rol !== requisito) {
    // Tiene sesión pero no el rol correcto → a su página de inicio
    window.location.replace(paginaInicio(usuario.rol));
    return false;
  }
  return true;
}

// Crea un enlace <li><a> de la barra
function crearEnlace(texto, href) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.textContent = texto;
  a.href = href;
  const actual = window.location.pathname.split('/').pop() || 'index.html';
  if (actual === href) a.classList.add('activo');
  li.appendChild(a);
  return li;
}

// Dibuja la barra de navegación según el rol
function renderizarNav() {
  const contenedor = document.getElementById('nav');
  if (!contenedor) return;

  contenedor.className = 'nav';
  contenedor.innerHTML = `
    <div class="nav__contenido">
      <a href="index.html" class="nav__logo">Tienda<span>ITLA</span></a>
      <ul class="nav__enlaces"></ul>
    </div>`;

  const lista = contenedor.querySelector('.nav__enlaces');
  lista.appendChild(crearEnlace('Catálogo', 'index.html'));

  if (!estaLogueado()) {
    lista.appendChild(crearEnlace('Carrito', 'carrito.html'));
    lista.appendChild(crearEnlace('Iniciar sesión', 'login.html'));
    lista.appendChild(crearEnlace('Registrarse', 'registro.html'));
    return;
  }

  const usuario = obtenerUsuario();

  if (usuario.rol === 'admin') {
    lista.appendChild(crearEnlace('Panel de administración', 'admin.html'));
  } else {
    lista.appendChild(crearEnlace('Carrito', 'carrito.html'));
    lista.appendChild(crearEnlace('Mis pedidos', 'mis-pedidos.html'));
  }

  // Saludo (con textContent para no insertar HTML del usuario)
  const liUsuario = document.createElement('li');
  liUsuario.className = 'nav__usuario';
  liUsuario.textContent = 'Hola, ' + usuario.nombre.split(' ')[0];
  const etiqueta = document.createElement('span');
  etiqueta.className = 'nav__rol';
  etiqueta.textContent = usuario.rol;
  liUsuario.appendChild(etiqueta);
  lista.appendChild(liUsuario);

  const liSalir = document.createElement('li');
  const btnSalir = document.createElement('button');
  btnSalir.className = 'btn btn--secundario';
  btnSalir.textContent = 'Cerrar sesión';
  btnSalir.addEventListener('click', () => cerrarSesion());
  liSalir.appendChild(btnSalir);
  lista.appendChild(liSalir);
}

// Se ejecuta en todas las páginas al cargar
document.addEventListener('DOMContentLoaded', () => {
  if (protegerPagina()) {
    renderizarNav();
  }
});
