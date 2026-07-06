import { mascotas } from '../data/mascotas.data.js';
import crypto from 'crypto';

class MascotasController {
  /**
   * GET /mascotas
   * Obtiene la lista completa de mascotas.
   */
  static getMascotas(req, res) {
    try {
      res.status(200).json({
        status: 'success',
        data: mascotas
      });
    } catch (error) {
      console.error('[Error en getMascotas]:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor al obtener las mascotas.'
      });
    }
  }

  /**
   * POST /mascotas
   * Crea una nueva mascota con ID único.
   */
  static createMascota(req, res) {
    try {
      const { nombre, especie, edad, dueño } = req.body;

      // Validación de datos básicos
      if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
        return res.status(400).json({
          status: 'fail',
          message: 'Datos inválidos: El nombre es obligatorio y debe ser un texto.'
        });
      }
      if (!especie || typeof especie !== 'string' || especie.trim() === '') {
        return res.status(400).json({
          status: 'fail',
          message: 'Datos inválidos: La especie es obligatoria y debe ser un texto.'
        });
      }
      if (edad === undefined || isNaN(parseInt(edad)) || parseInt(edad) < 0) {
        return res.status(400).json({
          status: 'fail',
          message: 'Datos inválidos: La edad es obligatoria y debe ser un número entero no negativo.'
        });
      }
      if (!dueño || typeof dueño !== 'string' || dueño.trim() === '') {
        return res.status(400).json({
          status: 'fail',
          message: 'Datos inválidos: El dueño es obligatorio y debe ser un texto.'
        });
      }

      // Crear nueva mascota con un ID único autogenerado
      const nuevaMascota = {
        id: crypto.randomUUID(),
        nombre: nombre.trim(),
        especie: especie.trim(),
        edad: parseInt(edad),
        dueño: dueño.trim()
      };

      // Guardar en la base de datos en memoria
      mascotas.push(nuevaMascota);

      res.status(201).json({
        status: 'success',
        message: 'Mascota registrada exitosamente.',
        data: nuevaMascota
      });
    } catch (error) {
      console.error('[Error en createMascota]:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor al registrar la mascota.'
      });
    }
  }

  /**
   * DELETE /mascotas/:id
   * Elimina una mascota por ID.
   */
  static deleteMascota(req, res) {
    try {
      const { id } = req.params;

      // Buscar el índice del registro
      const index = mascotas.findIndex(m => m.id === id);

      // Si no existe, retornar 404
      if (index === -1) {
        return res.status(404).json({
          status: 'fail',
          message: `Mascota con ID "${id}" no encontrada.`
        });
      }

      // Eliminar el elemento del array en memoria
      const [mascotaEliminada] = mascotas.splice(index, 1);

      res.status(200).json({
        status: 'success',
        message: 'Mascota eliminada correctamente.',
        data: mascotaEliminada
      });
    } catch (error) {
      console.error('[Error en deleteMascota]:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor al eliminar la mascota.'
      });
    }
  }
}

export default MascotasController;
