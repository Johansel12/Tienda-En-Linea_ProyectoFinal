const Producto = require('../models/Producto');

function manejarError(err, res) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'ID inválido' });
  }
  res.status(500).json({ error: 'Error del servidor' });
}

async function obtenerProductos(req, res) {
  try {
    const productos = await Producto.find();
    res.json(productos);
  } catch (err) {
    manejarError(err, res);
  }
}

async function obtenerProducto(req, res) {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (err) {
    manejarError(err, res);
  }
}

async function crearProducto(req, res) {
  try {
    const { nombre, descripcion, precio } = req.body;
    const producto = await Producto.create({ nombre, descripcion, precio });
    res.status(201).json(producto);
  } catch (err) {
    manejarError(err, res);
  }
}

async function actualizarProducto(req, res) {
  try {
    const { nombre, descripcion, precio } = req.body;
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { nombre, descripcion, precio },
      { new: true, runValidators: true }
    );
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (err) {
    manejarError(err, res);
  }
}

async function eliminarProducto(req, res) {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ mensaje: 'Producto eliminado' });
  } catch (err) {
    manejarError(err, res);
  }
}

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};