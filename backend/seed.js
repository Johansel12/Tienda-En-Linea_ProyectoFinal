// Script de siembra: llena la base de datos con productos y usuarios de prueba.
// Se ejecuta desde la carpeta backend con:  npm run seed
// Usa la misma conexión que el servidor (MONGODB_URI del archivo .env).
require('dotenv').config();
const mongoose = require('mongoose');
const Producto = require('./models/Producto');
const Usuario = require('./models/Usuario');
const Pedido = require('./models/Pedido');

// Fotos con URL pública (Opción B del proyecto)
const fotos = 'https://cdn.dummyjson.com/product-images';

const productos = [
  { nombre: 'Cama doble', descripcion: 'Cama para dormitorio', categoria: 'Hogar', precio: 24500, stock: 8, imagen: `${fotos}/furniture/annibale-colombo-bed/thumbnail.webp` },
  { nombre: 'Sofá de sala', descripcion: 'Sofá tapizado para la sala', categoria: 'Hogar', precio: 18900, stock: 10, imagen: `${fotos}/furniture/annibale-colombo-sofa/thumbnail.webp` },
  { nombre: 'Mesa de noche', descripcion: 'Mesa auxiliar de madera', categoria: 'Hogar', precio: 3200, stock: 15, imagen: `${fotos}/furniture/bedside-table-african-cherry/thumbnail.webp` },
  { nombre: 'Manzana', descripcion: 'Manzana roja por unidad', categoria: 'Supermercado', precio: 45, stock: 40, imagen: `${fotos}/groceries/apple/thumbnail.webp` },
  { nombre: 'Filete de res', descripcion: 'Filete de res por paquete', categoria: 'Supermercado', precio: 560, stock: 14, imagen: `${fotos}/groceries/beef-steak/thumbnail.webp` },
  { nombre: 'Alimento para gato', descripcion: 'Alimento para gato por paquete', categoria: 'Supermercado', precio: 325, stock: 22, imagen: `${fotos}/groceries/cat-food/thumbnail.webp` }
];

const sembrar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta MONGODB_URI en el archivo .env (copia .env.example como .env)');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    // Borrar datos anteriores para que no se dupliquen al ejecutarlo varias veces
    await Pedido.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});

    await Producto.insertMany(productos);

    // Se usa create() (no insertMany) para que el modelo Usuario encripte
    // la contraseña con bcryptjs antes de guardarla, igual que en el registro.
    await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@tienda.com',
      password: 'admin123',
      rol: 'admin'
    });

    await Usuario.create({
      nombre: 'Cliente de prueba',
      email: 'cliente@tienda.com',
      password: 'cliente123',
      rol: 'cliente'
    });

    console.log(`Datos de prueba creados: ${productos.length} productos, 1 admin y 1 cliente`);
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

sembrar();
