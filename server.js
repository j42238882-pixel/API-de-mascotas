import express from 'express';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mascotasRoutes from './routes/mascotas.routes.js';

// Cargar variables de entorno
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Servir archivos estáticos del sitio web
app.use(express.static(join(__dirname, 'public')));

// Ruta base - Servir el sitio web
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'index.html'));
});

// API status check
app.get('/api/status', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'API de Mascotas en funcionamiento'
  });
});

// Registrar las rutas modulares con el prefijo /api
app.use('/api/mascotas', mascotasRoutes);

// Manejo global de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Ruta ${req.originalUrl} no encontrada.`
  });
});

// Middleware global para captura de errores del servidor (500)
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]:', err);
  res.status(500).json({
    status: 'error',
    message: 'Ocurrió un error interno en el servidor.'
  });
});

// Levantar el servidor HTTP
app.listen(PORT, () => {
  console.log(`[Server] Servidor corriendo en http://localhost:${PORT}`);
});
