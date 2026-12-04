const mongoose = require('mongoose');

// Conecta a MongoDB usando la cadena del archivo .env
const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error.message);
    process.exit(1); // Sin base de datos la API no puede funcionar
  }
};

module.exports = conectarDB;
