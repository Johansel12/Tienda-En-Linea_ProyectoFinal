const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

// Devuelve al inventario el stock que ya se había descontado (si algo falla a mitad del pedido)
async function revertirStock(descontados) {
  for (const { id, cantidad } of descontados) {
    try {
      await Producto.updateOne({ _id: id }, { $inc: { stock: cantidad } });
    } catch (e) {
      console.error('No se pudo revertir el stock de', id, e);
    }
  }
}

// POST /pedidos  (solo cliente)
// Body: { items: [ { producto: "<id>", cantidad: 2 }, ... ] }
// - El total se calcula AQUÍ con los precios de la base de datos (nunca con lo que mande el frontend).
// - El stock se descuenta de forma atómica; si no alcanza → 400 y no se crea el pedido.
async function crearPedido(req, res) {
  const descontados = [];
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío: agrega al menos un producto' });
    }

    // Validar y juntar productos repetidos (si viene el mismo producto dos veces, se suman)
    const cantidades = new Map();
    for (const item of items) {
      const id = item && (item.producto || item.productoId);
      const cantidad = Number(item && item.cantidad);

      if (!id || !mongoose.isValidObjectId(id)) {
        return res.status(400).json({ mensaje: 'Hay un producto con ID inválido en el pedido' });
      }
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'La cantidad de cada producto debe ser un número entero mayor que 0' });
      }
      cantidades.set(String(id), (cantidades.get(String(id)) || 0) + cantidad);
    }

    const lineas = [];
    let total = 0;

    for (const [id, cantidad] of cantidades) {
      // Descuenta solo si hay stock suficiente (todo en una sola operación → sin condiciones de carrera)
      const producto = await Producto.findOneAndUpdate(
        { _id: id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { new: true }
      );

      if (!producto) {
        await revertirStock(descontados);
        const existente = await Producto.findById(id);
        if (!existente) {
          return res.status(404).json({ mensaje: 'Uno de los productos del carrito ya no existe' });
        }
        const disponible = existente.stock || 0;
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${existente.nombre}": pediste ${cantidad} y solo hay ${disponible} disponible(s)`
        });
      }

      descontados.push({ id, cantidad });
      lineas.push({ producto: producto._id, nombre: producto.nombre, precio: producto.precio, cantidad });
      total += producto.precio * cantidad;
    }

    total = Math.round(total * 100) / 100;

    const pedido = await Pedido.create({ usuario: req.usuario.id, items: lineas, total });
    return res.status(201).json(pedido);
  } catch (error) {
    await revertirStock(descontados);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error(error);
    return res.status(500).json({ mensaje: 'Error al crear el pedido' });
  }
}

// GET /pedidos/mis-pedidos  (solo cliente) → solo SUS pedidos, del más nuevo al más viejo
async function misPedidos(req, res) {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 });
    return res.json(pedidos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ mensaje: 'Error al obtener tus pedidos' });
  }
}

async function listarPedidos(req, res, next) {
  try {
    // Se trae el nombre y el email del cliente para mostrarlo en el panel
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 });
    return res.json(pedidos);
  } catch (error) {
    return next(error);
  }
}

async function cambiarEstado(req, res, next) {
  try {
    const pedido = await Pedido.findById(req.params.id);
    if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    const { estado } = req.body || {};
    if (!Pedido.schema.path('estado').enumValues.includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado no válido' });
    }
    pedido.estado = estado;
    await pedido.save();
    return res.json(pedido);
  } catch (error) {
    if (error.name === 'CastError') return res.status(400).json({ mensaje: 'ID no válido' });
    return next(error);
  }
}

module.exports = { crearPedido, misPedidos, listarPedidos, cambiarEstado };
