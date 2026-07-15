import db from '../data/database.js';
import crypto from 'crypto';

class MascotasController {
  /**
   * GET /api/mascotas
   * Obtiene la lista completa de mascotas.
   */
  static getMascotas(req, res) {
    try {
      const mascotas = db.prepare('SELECT * FROM mascotas').all();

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
   * GET /api/mascotas/:id
   * Obtiene una mascota por su ID.
   */
  static getMascotaById(req, res) {
    try {
      const { id } = req.params;

      const mascota = db.prepare('SELECT * FROM mascotas WHERE id = ?').get(id);

      if (!mascota) {
        return res.status(404).json({
          status: 'fail',
          message: 'Mascota no encontrada con el ID proporcionado.'
        });
      }

      res.status(200).json({
        status: 'success',
        data: mascota
      });
    } catch (error) {
      console.error('[Error en getMascotaById]:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor al obtener la mascota.'
      });
    }
  }

  /**
   * POST /api/mascotas
   * Crea una nueva mascota con ID único.
   */
  static createMascota(req, res) {
    try {
      const { nombre, especie, edad, dueno } = req.body;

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
      if (!dueno || typeof dueno !== 'string' || dueno.trim() === '') {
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
        dueno: dueno.trim()
      };

      // Guardar en la base de datos SQLite
      const stmt = db.prepare(`
        INSERT INTO mascotas (id, nombre, especie, edad, dueno)
        VALUES (?, ?, ?, ?, ?)
      `);
      stmt.run(nuevaMascota.id, nuevaMascota.nombre, nuevaMascota.especie, nuevaMascota.edad, nuevaMascota.dueno);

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
   * PUT /api/mascotas/:id
   * Actualiza una mascota existente por su ID.
   */
  static updateMascota(req, res) {
    try {
      const { id } = req.params;
      const { nombre, especie, edad, dueno } = req.body;

      // Verificar que la mascota existe
      const mascotaExistente = db.prepare('SELECT * FROM mascotas WHERE id = ?').get(id);

      if (!mascotaExistente) {
        return res.status(404).json({
          status: 'fail',
          message: 'Mascota no encontrada con el ID proporcionado.'
        });
      }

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
      if (!dueno || typeof dueno !== 'string' || dueno.trim() === '') {
        return res.status(400).json({
          status: 'fail',
          message: 'Datos inválidos: El dueño es obligatorio y debe ser un texto.'
        });
      }

      // Actualizar en la base de datos
      const stmt = db.prepare(`
        UPDATE mascotas SET nombre = ?, especie = ?, edad = ?, dueno = ?
        WHERE id = ?
      `);
      stmt.run(nombre.trim(), especie.trim(), parseInt(edad), dueno.trim(), id);

      // Obtener la mascota actualizada
      const mascotaActualizada = db.prepare('SELECT * FROM mascotas WHERE id = ?').get(id);

      res.status(200).json({
        status: 'success',
        message: 'Mascota actualizada correctamente.',
        data: mascotaActualizada
      });
    } catch (error) {
      console.error('[Error en updateMascota]:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor al actualizar la mascota.'
      });
    }
  }

  /**
   * DELETE /api/mascotas/:id
   * Elimina una mascota por ID.
   */
  static deleteMascota(req, res) {
    try {
      const { id } = req.params;

      // Buscar la mascota antes de eliminarla
      const mascota = db.prepare('SELECT * FROM mascotas WHERE id = ?').get(id);

      // Si no existe, retornar 404
      if (!mascota) {
        return res.status(404).json({
          status: 'fail',
          message: 'Mascota no encontrada con el ID proporcionado.'
        });
      }

      // Eliminar de la base de datos SQLite
      db.prepare('DELETE FROM mascotas WHERE id = ?').run(id);

      res.status(200).json({
        status: 'success',
        message: 'Mascota eliminada correctamente.',
        data: mascota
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
