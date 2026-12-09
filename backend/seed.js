require('dotenv').config();
const mongoose = require('mongoose');
const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');

async function cargarDatos() {
  const { MONGODB_URI, SEED_DB, SEED_ADMIN_PASSWORD, SEED_CLIENTE_PASSWORD } = process.env;
  if (!MONGODB_URI || !/^tienda_pruebas(?:_[a-z0-9]+)?$/.test(SEED_DB || '') ||
      [SEED_ADMIN_PASSWORD, SEED_CLIENTE_PASSWORD].some(password => !password || password.length < 12) ||
      SEED_ADMIN_PASSWORD === SEED_CLIENTE_PASSWORD) {
    throw new Error('Configura SEED_DB y dos contraseñas de prueba distintas de al menos 12 caracteres.');
  }

  await mongoose.connect(MONGODB_URI, { dbName: SEED_DB });
  for (const [rol, password] of [['admin', SEED_ADMIN_PASSWORD], ['cliente', SEED_CLIENTE_PASSWORD]]) {
    const email = `${rol}-prueba@example.com`;
    if (!(await Usuario.exists({ email }))) {
      await Usuario.create({ nombre: `Usuario ${rol} de prueba`, email, password, rol });
    }
  }

  const nombre = 'Cuaderno de prueba';
  await Producto.updateOne({ nombre }, {
    $setOnInsert: { nombre, descripcion: 'Producto para probar compras', categoria: 'Papelería', precio: 150, stock: 25 }
  }, { upsert: true, runValidators: true });
  console.log(`Datos de prueba disponibles en ${SEED_DB}.`);
}

cargarDatos().catch(error => {
  console.error(error.name === 'Error' ? error.message : 'No se pudieron cargar los datos de prueba.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
