// ===== Pantalla de registro =====

const formRegistro = document.getElementById('form-registro');
const alertaRegistro = document.getElementById('alerta');
const btnRegistrar = document.getElementById('btn-registrar');

if (estaLogueado()) {
  window.location.replace(paginaInicio(obtenerUsuario().rol));
}

function mostrarAlerta(texto, tipo = 'error') {
  alertaRegistro.textContent = texto;
  alertaRegistro.className = `alerta alerta--${tipo}`;
}

// Validación en el navegador (el backend vuelve a validar todo)
function validar({ nombre, email, password, confirmar }) {
  if (!nombre || !email || !password || !confirmar) return 'Completa todos los campos.';
  if (nombre.length < 2) return 'El nombre debe tener al menos 2 caracteres.';
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Escribe un email válido.';
  if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  if (password !== confirmar) return 'Las contraseñas no coinciden.';
  return null;
}

formRegistro.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const valores = {
    nombre: formRegistro.nombre.value.trim(),
    email: formRegistro.email.value.trim(),
    password: formRegistro.password.value,
    confirmar: formRegistro.confirmar.value
  };

  const errorValidacion = validar(valores);
  if (errorValidacion) {
    mostrarAlerta(errorValidacion);
    return;
  }

  btnRegistrar.disabled = true;
  btnRegistrar.textContent = 'Creando cuenta...';

  try {
    const datos = await apiFetch('/auth/registro', {
      method: 'POST',
      body: { nombre: valores.nombre, email: valores.email, password: valores.password }
    });
    // El registro ya devuelve token: se inicia sesión directamente
    guardarSesion(datos.token, datos.usuario);
    mostrarAlerta('¡Cuenta creada! Redirigiendo al catálogo...', 'exito');
    setTimeout(() => { window.location.href = 'index.html'; }, 800);
  } catch (error) {
    mostrarAlerta(error.message);
    btnRegistrar.disabled = false;
    btnRegistrar.textContent = 'Crear cuenta';
  }
});
