// ===== Pantalla de inicio de sesión =====

const formLogin = document.getElementById('form-login');
const alertaLogin = document.getElementById('alerta');
const btnEntrar = document.getElementById('btn-entrar');

// Si ya tiene sesión, no tiene sentido mostrar el login
if (estaLogueado()) {
  window.location.replace(paginaInicio(obtenerUsuario().rol));
}

function mostrarAlerta(texto, tipo = 'error') {
  alertaLogin.textContent = texto;
  alertaLogin.className = `alerta alerta--${tipo}`;
}

// Página a la que se vuelve después del login (?volver=carrito.html)
function destinoDespuesDelLogin(rol) {
  const volver = new URLSearchParams(window.location.search).get('volver');
  // Solo se aceptan páginas internas (.html) para evitar redirecciones a otros sitios
  if (volver && /^[\w-]+\.html(\?.*)?$/.test(volver) && !volver.startsWith('login') && !volver.startsWith('registro')) {
    return volver;
  }
  return paginaInicio(rol);
}

formLogin.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const email = formLogin.email.value.trim();
  const password = formLogin.password.value;

  if (!email || !password) {
    mostrarAlerta('Escribe tu email y tu contraseña.');
    return;
  }

  btnEntrar.disabled = true;
  btnEntrar.textContent = 'Entrando...';

  try {
    const datos = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    guardarSesion(datos.token, datos.usuario);
    mostrarAlerta('¡Bienvenido, ' + datos.usuario.nombre + '!', 'exito');
    window.location.href = destinoDespuesDelLogin(datos.usuario.rol);
  } catch (error) {
    mostrarAlerta(error.message);
    btnEntrar.disabled = false;
    btnEntrar.textContent = 'Entrar';
  }
});
