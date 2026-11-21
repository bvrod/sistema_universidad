const express = require('express');
const cors    = require('cors');
require('dotenv').config();
 
const app = express();

// Configuración CORS mejorada
const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3001', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
};

app.use(cors(corsOptions));
app.use(express.json());

// Ruta raíz
app.get('/', (req, res) => 
  res.json({ ok: true, message: 'Servidor funcionando correctamente' })
);

// Rutas
app.use('/api/auth',           require('./src/routes/auth.routes'));
app.use('/api/carreras',       require('./src/routes/carreras.routes'));
app.use('/api/materias',       require('./src/routes/materias.routes'));
app.use('/api/alumnos',        require('./src/routes/alumnos.routes'));
app.use('/api/docentes',       require('./src/routes/docentes.routes'));
app.use('/api/grupos',         require('./src/routes/grupos.routes'));
app.use('/api/inscripciones',  require('./src/routes/inscripciones.routes'));
app.use('/api/calificaciones', require('./src/routes/calificaciones.routes'));
app.use('/api/kardex',         require('./src/routes/kardex.routes'));
app.use('/api/profesor',       require('./src/routes/profesor.routes'));
app.use('/api/alumno',         require('./src/routes/alumno.routes'));
 
// Health check
app.get('/api/health', (req, res) =>
  res.json({ ok: true, timestamp: new Date().toISOString() })
);
 
// Manejo de rutas no encontradas
app.use((req, res) =>
  res.status(404).json({ ok: false, message: 'Ruta no encontrada' })
);
 
// Manejo global de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ ok: false, message: 'Error interno del servidor' });
});
 
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀  Servidor corriendo en puerto ${PORT}`));
