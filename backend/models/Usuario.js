const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    minlength: [2, 'El nombre debe tener al menos 2 caracteres']
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'El email no es válido']
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
    select: false // nunca se devuelve en las consultas, salvo que se pida con .select('+password')
  },
  rol: {
    type: String,
    enum: { values: ['cliente', 'admin'], message: 'El rol debe ser "cliente" o "admin"' },
    default: 'cliente'
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});

// Antes de guardar: encripta la contraseña (solo si es nueva o cambió)
usuarioSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compara la contraseña escrita con la encriptada
usuarioSchema.methods.compararPassword = function (passwordEscrita) {
  return bcrypt.compare(passwordEscrita, this.password);
};

// Al convertir a JSON (cuando se responde al cliente) se quita la contraseña
usuarioSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Usuario', usuarioSchema);
