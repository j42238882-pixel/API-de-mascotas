import express from 'express';
import MascotasController from '../controllers/mascotas.controller.js';

const router = express.Router();

// Ruta: /mascotas
router.get('/', MascotasController.getMascotas);
router.post('/', MascotasController.createMascota);

// Ruta: /mascotas/:id
router.delete('/:id', MascotasController.deleteMascota);

export default router;
