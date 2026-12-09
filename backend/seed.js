require('dotenv').config();
const mongoose = require('mongoose');
const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');
const Pedido = require('./models/Pedido');

const fotos = 'https://cdn.dummyjson.com/product-images';
const productos = [
  { nombre: 'Cama doble', descripcion: 'Cama para dormitorio', categoria: 'Hogar', precio: 24500, stock: 8, imagen: `${fotos}/furniture/annibale-colombo-bed/thumbnail.webp` },
  { nombre: 'Sofá de sala', descripcion: 'Sofá tapizado para la sala', categoria: 'Hogar', precio: 18900, stock: 10, imagen: `${fotos}/furniture/annibale-colombo-sofa/thumbnail.webp` },
  { nombre: 'Mesa de noche', descripcion: 'Mesa auxiliar de madera', categoria: 'Hogar', precio: 3200, stock: 15, imagen: `${fotos}/furniture/bedside-table-african-cherry/thumbnail.webp` },
  { nombre: 'Manzana', descripcion: 'Manzana roja por unidad', categoria: 'Supermercado', precio: 45, stock: 40, imagen: `${fotos}/groceries/apple/thumbnail.webp` },
  { nombre: 'Filete de res', descripcion: 'Filete de res por paquete', categoria: 'Supermercado', precio: 560, stock: 14, imagen: `${fotos}/groceries/beef-steak/thumbnail.webp` },
  { nombre: 'Alimento para gato', descripcion: 'Alimento para gato por paquete', categoria: 'Supermercado', precio: 325, stock: 22, imagen: `${fotos}/groceries/cat-food/thumbnail.webp` }
];

async function cargarDatos() {
  const { MONGODB_URI, SEED_DB, SEED_ADMIN_PASSWORD, SEED_CLIENTE_PASSWORD } = process.env;
  if (!MONGODB_URI || !/^tienda_pruebas(?:_[a-z0-9]+)?$/.test(SEED_DB || '') ||
      [SEED_ADMIN_PASSWORD, SEED_CLIENTE_PASSWORD].some(password => !password || password.length < 12) ||
      SEED_ADMIN_PASSWORD === SEED_CLIENTE_PASSWORD) {
    throw new Error('Configura SEED_DB y dos contraseñas de prueba distintas de al menos 12 caracteres.');
  }

  await mongoose.connect(MONGODB_URI, { dbName: SEED_DB });
  if (process.argv.includes('--reset')) {
    await Pedido.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});
  }
  for (const [rol, password] of [['admin', SEED_ADMIN_PASSWORD], ['cliente', SEED_CLIENTE_PASSWORD]]) {
    const email = `${rol}-prueba@example.com`;
    if (!(await Usuario.exists({ email }))) {
      await Usuario.create({ nombre: `Usuario ${rol} de prueba`, email, password, rol });
    }
  }

  for (const producto of productos) {
    await Producto.updateOne({ nombre: producto.nombre }, {
      $setOnInsert: producto
    }, { upsert: true, runValidators: true });
  }
  console.log(`Datos de prueba disponibles en ${SEED_DB}.`);
}

cargarDatos().catch(error => {
  console.error(error.name === 'Error' ? error.message : 'No se pudieron cargar los datos de prueba.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
