const mongoose = require('mongoose');

// Cada línea del pedido guarda una "foto" del producto al momento de comprar
// (nombre y precio), así el historial no cambia si luego editan el producto.
const itemPedidoSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 },
  cantidad: { type: Number, required: true, min: [1, 'La cantidad mínima es 1'] }
});

const pedidoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  items: {
    type: [itemPedidoSchema],
    validate: [(items) => items.length > 0, 'El pedido debe tener al menos un producto']
  },
  total: { type: Number, required: true, min: 0 },
  estado: {
    type: String,
    enum: { values: ['pendiente', 'enviado', 'entregado'], message: 'Estado no válido' },
    default: 'pendiente'
  },
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pedido', pedidoSchema);
