// ===== Conexión con la API (la usan todas las pantallas) =====

// Si la página la sirve el backend (npm run dev → http://localhost:3000) se usa el mismo servidor.
// Si la abren con Live Server (puerto 5500/5501) o como archivo, apunta al backend en el puerto 3000.
const API_URL = (window.location.protocol === 'file:' || ['5500', '5501'].includes(window.location.port))
  ? 'http://localhost:3000'
  : '';

/**
 * Hace una petición a la API y devuelve los datos ya convertidos de JSON.
 * - Agrega el token automáticamente si hay sesión.
 * - Si el body es FormData (subir fotos con multer), no pone Content-Type.
 * - Si la respuesta no es correcta, lanza un Error con el mensaje del backend.
 *
 * Ejemplos:
 *   const datos = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
 *   const productos = await apiFetch('/productos?categoria=ropa');
 */
async function apiFetch(ruta, opciones = {}) {
  const headers = { ...(opciones.headers || {}) };
  let body = opciones.body;

  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const token = obtenerToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, { ...opciones, headers, body });
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?');
  }

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch (e) {
    datos = null;
  }

  if (!respuesta.ok) {
    // Token vencido o inválido en una página que requiere sesión: cerrar sesión y mandar al login
    if (respuesta.status === 401 && token) {
      cerrarSesion(true);
    }
    const error = new Error((datos && datos.mensaje) || `Error ${respuesta.status}`);
    error.status = respuesta.status;
    throw error;
  }

  return datos;
}
