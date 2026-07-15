// Configuración e inicialización de la base de datos SQLite
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Crear o abrir la base de datos en la carpeta data/
const dbPath = join(__dirname, 'mascotas.db');
const db = new Database(dbPath);

// Habilitar WAL mode para mejor rendimiento
db.pragma('journal_mode = WAL');

// Crear la tabla de mascotas si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS mascotas (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    especie TEXT NOT NULL,
    edad INTEGER NOT NULL,
    dueno TEXT NOT NULL
  )
`);

// Insertar datos iniciales solo si la tabla está vacía
const count = db.prepare('SELECT COUNT(*) as total FROM mascotas').get();

if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO mascotas (id, nombre, especie, edad, dueno)
    VALUES (?, ?, ?, ?, ?)
  `);

  const datosIniciales = [
    ['1', 'Bobby', 'Perro', 3, 'Juan Pérez'],
    ['2', 'Luna', 'Gato', 2, 'María González'],
    ['3', 'Rocky', 'Perro', 5, 'Carlos Muñoz']
  ];

  // Insertar todos los registros dentro de una transacción
  const insertarTodos = db.transaction((mascotas) => {
    for (const mascota of mascotas) {
      insert.run(...mascota);
    }
  });

  insertarTodos(datosIniciales);
  console.log('[Database] Datos iniciales insertados en la base de datos.');
}

// Cierre limpio de la base de datos al terminar el proceso
process.on('SIGINT', () => {
  console.log('\n[Database] Cerrando conexión a la base de datos...');
  db.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('[Database] Cerrando conexión a la base de datos...');
  db.close();
  process.exit(0);
});

console.log('[Database] Base de datos SQLite conectada correctamente.');

export default db;
