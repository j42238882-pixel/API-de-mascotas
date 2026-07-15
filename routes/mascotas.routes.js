import express from 'express';
import MascotasController from '../controllers/mascotas.controller.js';

const router = express.Router();

// Ruta: /api/mascotas
router.get('/', MascotasController.getMascotas);
router.post('/', MascotasController.createMascota);

// Ruta: /api/mascotas/:id
router.get('/:id', MascotasController.getMascotaById);
router.put('/:id', MascotasController.updateMascota);
router.delete('/:id', MascotasController.deleteMascota);

export default router;
