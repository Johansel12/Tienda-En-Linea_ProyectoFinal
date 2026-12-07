require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const conectarDB = require('./config/db');

// Revisa que existan las variables del .env antes de arrancar
['MONGODB_URI', 'JWT_SECRET'].forEach((variable) => {
  if (!process.env[variable]) {
    console.error(`❌ Falta la variable ${variable} en el archivo .env (copia .env.example como .env)`);
    process.exit(1);
  }
});

const app = express();

// ---------- Middlewares generales ----------
app.use(cors());
app.use(express.json());

// Fotos de productos (las sube el integrante 2 con multer)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// El mismo servidor entrega el frontend: http://localhost:3000
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- Rutas de la API ----------
app.use('/auth', require('./routes/auth'));
app.use('/productos', require('./routes/productos'));

// Los demás integrantes descomentan su línea cuando suban su archivo de rutas:
// app.use('/productos', require('./routes/productos')); // Integrante 2
// app.use('/pedidos', require('./routes/pedidos'));     // Integrantes 3 y 4

// ---------- Ruta no encontrada (404) ----------
app.use((req, res) => {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// ---------- Manejo de errores generales ----------
app.use((err, req, res, next) => {
  // JSON mal escrito en el body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }
  console.error(err);
  res.status(err.status || 500).json({ mensaje: err.message || 'Error interno del servidor' });
});

// ---------- Arranque ----------
const PORT = process.env.PORT || 3000;

conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
  });
});
