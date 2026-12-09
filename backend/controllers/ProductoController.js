
const Producto = require('../models/Producto');

function manejarError(err, res) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ mensaje: err.message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ mensaje: 'ID inválido' });
  }

  console.error(err);
  return res.status(500).json({ mensaje: 'Error del servidor' });
}

async function obtenerProductos(req, res) {
  try {
    const { buscar, categoria } = req.query;
    const filtros = {};

    if (buscar && buscar.trim()) {
      const texto = buscar.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filtros.$or = [
        { nombre: { $regex: texto, $options: 'i' } },
        { descripcion: { $regex: texto, $options: 'i' } }
      ];
    }

    if (categoria && categoria.trim()) {
      filtros.categoria = categoria.trim();
    }

    const productos = await Producto.find(filtros);

    return res.json(productos);
  } catch (err) {
    return manejarError(err, res);
  }
}

async function obtenerProducto(req, res) {
  try {
    const producto = await Producto.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.json(producto);
  } catch (err) {
    return manejarError(err, res);
  }
}

async function crearProducto(req, res) {
  try {
    const {
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      imagen
    } = req.body;

    const producto = await Producto.create({
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      imagen
    });

    return res.status(201).json(producto);
  } catch (err) {
    return manejarError(err, res);
  }
}

async function actualizarProducto(req, res) {
  try {
    const camposPermitidos = [
      'nombre',
      'descripcion',
      'precio',
      'stock',
      'categoria',
      'imagen'
    ];

    const datosActualizar = {};

    camposPermitidos.forEach(campo => {
      if (req.body[campo] !== undefined) {
        datosActualizar[campo] = req.body[campo];
      }
    });

    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      datosActualizar,
      {
        new: true,
        runValidators: true
      }
    );

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.json(producto);
  } catch (err) {
    return manejarError(err, res);
  }
}

async function eliminarProducto(req, res) {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (err) {
    return manejarError(err, res);
  }
}

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
