const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Crea el token JWT con los datos mínimos del usuario
const generarToken = (usuario) => {
  return jwt.sign(
    { id: usuario._id, nombre: usuario.nombre, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
};

// Datos del usuario que se devuelven al frontend (sin contraseña)
const datosPublicos = (usuario) => ({
  id: usuario._id,
  nombre: usuario.nombre,
  email: usuario.email,
  rol: usuario.rol
});

// POST /auth/registro  (público) — registra siempre como "cliente"
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' });
    }

    const existe = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (existe) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }

    // El rol se fuerza a "cliente": nadie puede registrarse como admin desde la API
    const usuario = await Usuario.create({ nombre, email, password, rol: 'cliente' });

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      token: generarToken(usuario),
      usuario: datosPublicos(usuario)
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensaje = Object.values(error.errors).map(e => e.message).join('. ');
      return res.status(400).json({ mensaje });
    }
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor al registrar' });
  }
};

// POST /auth/login  (público) — devuelve el token
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' });
    }

    // Se pide la contraseña explícitamente porque en el modelo tiene select: false
    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() }).select('+password');

    // Mismo mensaje si no existe el email o si la contraseña está mal (no damos pistas)
    if (!usuario || !(await usuario.compararPassword(password))) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
    }

    res.status(200).json({
      mensaje: 'Inicio de sesión correcto',
      token: generarToken(usuario),
      usuario: datosPublicos(usuario)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor al iniciar sesión' });
  }
};

// GET /auth/perfil  (requiere token) — devuelve el usuario de la sesión
const perfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    res.status(200).json({ usuario: datosPublicos(usuario) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

module.exports = { registro, login, perfil };
