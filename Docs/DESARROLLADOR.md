# 🛠️ Guía del Desarrollador — API de Mascotas

> Documentación técnica dirigida a desarrolladores que deseen contribuir, extender, depurar o comprender en profundidad el funcionamiento interno de la API de Mascotas.

---

## 📚 Tabla de Contenido

1. [Configuración del entorno de desarrollo](#1-configuración-del-entorno-de-desarrollo)
2. [Arquitectura interna detallada](#2-arquitectura-interna-detallada)
3. [Flujo de una petición HTTP](#3-flujo-de-una-petición-http)
4. [Guía de archivos del proyecto](#4-guía-de-archivos-del-proyecto)
5. [Capa de datos: SQLite con better-sqlite3](#5-capa-de-datos-sqlite-con-better-sqlite3)
6. [Capa de controladores: lógica de negocio](#6-capa-de-controladores-lógica-de-negocio)
7. [Capa de enrutamiento](#7-capa-de-enrutamiento)
8. [Servidor y middleware](#8-servidor-y-middleware)
9. [Sistema de módulos (ES Modules)](#9-sistema-de-módulos-es-modules)
10. [Pruebas de la API](#10-pruebas-de-la-api)
11. [Guía para extender la API](#11-guía-para-extender-la-api)
12. [Convenciones del proyecto](#12-convenciones-del-proyecto)
13. [Depuración y troubleshooting](#13-depuración-y-troubleshooting)
14. [Dependencias del proyecto](#14-dependencias-del-proyecto)

---

## 1. Configuración del entorno de desarrollo

### Requisitos

| Herramienta | Versión mínima | Propósito |
|-------------|----------------|-----------|
| Node.js | v18+ | Entorno de ejecución JavaScript |
| npm | v9+ | Gestor de paquetes (incluido con Node.js) |
| Git | Cualquiera | Control de versiones |
| VS Code | Cualquiera | Editor recomendado |

### Extensiones recomendadas para VS Code

- **REST Client** — Ejecuta los archivos `.http` directamente desde el editor
- **ESLint** — Linting de JavaScript
- **Prettier** — Formateo automático de código
- **SQLite Viewer** — Visualiza el contenido de `mascotas.db`

### Configuración inicial

```bash
# 1. Clonar el repositorio
git clone https://github.com/j42238882-pixel/API-de-mascotas.git
cd API-de-mascotas

# 2. Instalar dependencias
npm install

# 3. (Opcional) Crear archivo de variables de entorno
echo "PORT=3000" > .env

# 4. Iniciar en modo desarrollo con hot-reload
npm run dev
```

### Scripts disponibles en `package.json`

| Script | Comando | Descripción |
|--------|---------|-------------|
| `start` | `node server.js` | Ejecuta el servidor en modo producción |
| `dev` | `nodemon server.js` | Ejecuta con recarga automática en cada cambio |

---

## 2. Arquitectura interna detallada

### Patrón MVC simplificado (sin Vista)

El proyecto implementa un patrón **Model-Controller-Router** diseñado para APIs REST:

```
Solicitud HTTP
    │
    ▼
┌──────────────────────────────────────┐
│  server.js                           │
│  ├── express.json() middleware       │
│  ├── express.static() middleware     │
│  ├── Rutas del sitio web (GET /)     │
│  ├── Ruta de status (/api/status)    │
│  ├── Router /mascotas                │
│  ├── Middleware 404 (catch-all)      │
│  └── Middleware de error 500         │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  routes/mascotas.routes.js           │
│  ├── GET /       → getMascotas()     │
│  ├── POST /      → createMascota()   │
│  └── DELETE /:id → deleteMascota()   │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  controllers/mascotas.controller.js  │
│  ├── Validación de datos de entrada  │
│  ├── Generación de UUID              │
│  ├── Operaciones SQL (SELECT, etc.)  │
│  └── Construcción de respuestas JSON │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  data/database.js                    │
│  ├── Conexión a SQLite               │
│  ├── Creación de tabla `mascotas`    │
│  └── Inserción de datos iniciales    │
└──────────────────────────────────────┘
```

### Principios de diseño

- **Separación de responsabilidades**: Cada capa tiene un propósito claro y no mezcla lógica
- **Modularidad**: Los componentes son intercambiables (podrías reemplazar SQLite por PostgreSQL solo cambiando `database.js`)
- **Stateless**: Cada petición es independiente, no se mantiene estado de sesión
- **Fail-safe**: Todos los controladores tienen bloques `try/catch` con respuestas de error consistentes

---

## 3. Flujo de una petición HTTP

### Ejemplo: `POST /mascotas` (crear una mascota)

```mermaid
sequenceDiagram
    participant C as Cliente
    participant S as server.js
    participant M as express.json()
    participant R as mascotas.routes.js
    participant CT as MascotasController
    participant DB as database.js (SQLite)

    C->>S: POST /mascotas (JSON body)
    S->>M: Parsea el body JSON
    M->>S: req.body disponible
    S->>R: Redirige a router /mascotas
    R->>CT: Ejecuta createMascota(req, res)
    CT->>CT: Extrae y valida campos
    alt Validación falla
        CT->>C: 400 Bad Request + mensaje de error
    else Validación exitosa
        CT->>CT: Genera UUID con crypto.randomUUID()
        CT->>DB: INSERT INTO mascotas VALUES(...)
        DB->>CT: Inserción exitosa
        CT->>C: 201 Created + datos de la mascota
    end
```

### Ejemplo: `DELETE /mascotas/:id`

```mermaid
sequenceDiagram
    participant C as Cliente
    participant R as mascotas.routes.js
    participant CT as MascotasController
    participant DB as database.js (SQLite)

    C->>R: DELETE /mascotas/abc-123
    R->>CT: Ejecuta deleteMascota(req, res)
    CT->>DB: SELECT * FROM mascotas WHERE id = 'abc-123'
    alt Mascota no encontrada
        DB->>CT: null
        CT->>C: 404 Not Found
    else Mascota encontrada
        DB->>CT: Objeto mascota
        CT->>DB: DELETE FROM mascotas WHERE id = 'abc-123'
        DB->>CT: Eliminación exitosa
        CT->>C: 200 OK + datos de la mascota eliminada
    end
```

---

## 4. Guía de archivos del proyecto

### `server.js` — Punto de entrada

**Responsabilidades:**
- Inicializar la aplicación Express
- Cargar variables de entorno con `dotenv`
- Configurar middleware de parseo JSON
- Servir archivos estáticos de `/public`
- Montar el router de mascotas en `/mascotas`
- Manejar rutas no encontradas (404)
- Manejar errores del servidor (500)
- Levantar el servidor HTTP en el puerto configurado

**Orden de middleware (importa):**
```
1. express.json()           → Parsea body JSON
2. express.static('public') → Sirve archivos estáticos
3. GET /                    → Página principal
4. GET /api/status          → Health check
5. /mascotas (router)       → API de mascotas
6. 404 catch-all            → Rutas no encontradas
7. Error handler            → Errores 500
```

> ⚠️ **Nota importante:** El middleware 404 (`app.use((req, res) => ...)`) DEBE estar después de todas las rutas, y el error handler (`app.use((err, req, res, next) => ...)`) DEBE ser el último middleware registrado.

---

### `routes/mascotas.routes.js` — Enrutador

**Responsabilidades:**
- Definir la tabla de rutas HTTP para el recurso `mascotas`
- Mapear cada combinación método+ruta a su controlador

**Tabla de rutas:**

| Método | Ruta completa | Ruta en router | Handler |
|--------|---------------|----------------|---------|
| `GET` | `/mascotas` | `/` | `MascotasController.getMascotas` |
| `POST` | `/mascotas` | `/` | `MascotasController.createMascota` |
| `DELETE` | `/mascotas/:id` | `/:id` | `MascotasController.deleteMascota` |

**¿Por qué las rutas internas son `/` y no `/mascotas`?**
Porque en `server.js` se monta el router con el prefijo `/mascotas`:
```js
app.use('/mascotas', mascotasRoutes);
```
Esto hace que `/` dentro del router sea equivalente a `/mascotas` externamente.

---

### `controllers/mascotas.controller.js` — Controlador

**Responsabilidades:**
- Extraer datos del `req.body` y `req.params`
- Validar tipos y valores de los campos
- Ejecutar queries SQL contra la base de datos
- Construir y enviar respuestas JSON con códigos HTTP apropiados
- Capturar errores inesperados con `try/catch`

**Clase `MascotasController`:**

| Método estático | Endpoint | Descripción |
|----------------|----------|-------------|
| `getMascotas(req, res)` | `GET /mascotas` | Retorna todas las mascotas |
| `createMascota(req, res)` | `POST /mascotas` | Valida datos y crea nueva mascota |
| `deleteMascota(req, res)` | `DELETE /mascotas/:id` | Busca, valida existencia y elimina |

**Lógica de validación en `createMascota`:**

```js
// 1. Nombre: obligatorio, tipo string, no vacío
if (!nombre || typeof nombre !== 'string' || nombre.trim() === '')

// 2. Especie: obligatorio, tipo string, no vacío
if (!especie || typeof especie !== 'string' || especie.trim() === '')

// 3. Edad: obligatorio, número entero >= 0
if (edad === undefined || isNaN(parseInt(edad)) || parseInt(edad) < 0)

// 4. Dueño: obligatorio, tipo string, no vacío
if (!dueño || typeof dueño !== 'string' || dueño.trim() === '')
```

> Los valores de texto se sanitizan con `.trim()` antes de almacenarlos.

---

### `data/database.js` — Capa de persistencia

**Responsabilidades:**
- Crear y conectar la base de datos SQLite
- Habilitar WAL mode para mejor rendimiento de escritura
- Crear la tabla `mascotas` si no existe
- Insertar datos iniciales si la tabla está vacía
- Exportar la instancia `db` para ser usada en controladores

**Esquema de la tabla:**
```sql
CREATE TABLE IF NOT EXISTS mascotas (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    especie TEXT NOT NULL,
    edad INTEGER NOT NULL,
    dueño TEXT NOT NULL
)
```

**WAL Mode:**
```js
db.pragma('journal_mode = WAL');
```
El modo WAL (Write-Ahead Logging) permite lecturas concurrentes mientras se escriben datos, mejorando el rendimiento significativamente comparado con el modo journal por defecto.

**Datos iniciales (seed):**
Solo se insertan si la tabla está vacía (previene duplicados al reiniciar):
```js
const count = db.prepare('SELECT COUNT(*) as total FROM mascotas').get();
if (count.total === 0) {
    // Insertar datos dentro de una transacción
}
```

---

### `data/mascotas.data.js` — Datos de referencia (legacy)

Este archivo contiene los datos iniciales en formato de array JavaScript. Actualmente es un archivo **de referencia** ya que la persistencia real se maneja a través de SQLite en `database.js`.

---

### `test.http` — Pruebas HTTP

Archivo compatible con la extensión **REST Client** de VS Code. Contiene pruebas predefinidas para cada endpoint de la API.

---

## 5. Capa de datos: SQLite con better-sqlite3

### ¿Por qué better-sqlite3?

| Característica | `better-sqlite3` | `sqlite3` (node) |
|---------------|-------------------|-------------------|
| API | **Sincrónica** | Asincrónica (callbacks) |
| Rendimiento | Más rápido | Más lento |
| Transacciones | Soporte nativo | Manual |
| Uso de memoria | Eficiente | Similar |

La API sincrónica de `better-sqlite3` simplifica enormemente el código, ya que no necesitas manejar Promises ni callbacks para operaciones de base de datos.

### Operaciones SQL utilizadas

| Operación | Método | Uso |
|-----------|--------|-----|
| Consultar múltiples filas | `db.prepare('SELECT...').all()` | Obtener todas las mascotas |
| Consultar una fila | `db.prepare('SELECT...').get(id)` | Buscar mascota por ID |
| Insertar | `db.prepare('INSERT...').run(...)` | Crear nueva mascota |
| Eliminar | `db.prepare('DELETE...').run(id)` | Eliminar mascota por ID |
| Contar filas | `db.prepare('SELECT COUNT(*)...').get()` | Verificar si hay datos iniciales |

### Transacciones

Las inserciones masivas (seed) se ejecutan dentro de una transacción para garantizar atomicidad:

```js
const insertarTodos = db.transaction((mascotas) => {
    for (const mascota of mascotas) {
        insert.run(...mascota);
    }
});
insertarTodos(datosIniciales);
```

Si alguna inserción falla, **todas** se revierten automáticamente.

---

## 6. Capa de controladores: lógica de negocio

### Patrón de respuesta estándar

Todas las respuestas siguen un formato JSON consistente:

**Respuesta exitosa:**
```json
{
    "status": "success",
    "message": "Descripción opcional del resultado",
    "data": { /* objeto o array de datos */ }
}
```

**Respuesta de error de validación:**
```json
{
    "status": "fail",
    "message": "Descripción del error de validación"
}
```

**Respuesta de error del servidor:**
```json
{
    "status": "error",
    "message": "Descripción genérica del error"
}
```

### Generación de IDs

Los identificadores únicos se generan con:
```js
crypto.randomUUID()  // Ejemplo: "e00940dc-6a68-450e-a4c3-659f8a379461"
```

Esto produce un UUID v4 estándar (RFC 4122), garantizando unicidad sin colisiones.

---

## 7. Capa de enrutamiento

### Anatomía de una ruta Express

```js
// En mascotas.routes.js
router.get('/', MascotasController.getMascotas);
//     │     │           │
//     │     │           └── Handler: método del controlador
//     │     └── Ruta interna del router
//     └── Método HTTP
```

### Parámetros de ruta

El endpoint `DELETE /:id` usa un **parámetro de ruta** dinámico:
```
DELETE /mascotas/abc-123
                 ↕
req.params.id = "abc-123"
```

---

## 8. Servidor y middleware

### Cadena de middleware

Express procesa los middleware en orden de registro. El orden actual es crítico:

```js
// 1. Parseo de JSON (necesario antes de acceder a req.body)
app.use(express.json());

// 2. Archivos estáticos (CSS, JS, HTML del frontend)
app.use(express.static(join(__dirname, 'public')));

// 3. Página principal
app.get('/', (req, res) => res.sendFile(...));

// 4. Health check
app.get('/api/status', ...);

// 5. API de mascotas
app.use('/mascotas', mascotasRoutes);

// 6. 404 - DEBE ir después de todas las rutas
app.use((req, res) => { ... });

// 7. Error handler - DEBE ser el último (4 parámetros)
app.use((err, req, res, next) => { ... });
```

### Variables de entorno

| Variable | Default | Descripción |
|----------|---------|-------------|
| `PORT` | `3000` | Puerto del servidor HTTP |

---

## 9. Sistema de módulos (ES Modules)

El proyecto usa **ES Modules** (`import`/`export`) en lugar de CommonJS (`require`/`module.exports`).

### Configuración

En `package.json`:
```json
{
    "type": "module"
}
```

### Implicaciones

| CommonJS | ES Modules (usado) |
|----------|---------------------|
| `const x = require('x')` | `import x from 'x'` |
| `module.exports = x` | `export default x` |
| `__dirname` disponible | Requiere cálculo manual |
| `__filename` disponible | Requiere cálculo manual |

### Cálculo de `__dirname` en ES Modules

```js
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

---

## 10. Pruebas de la API

### Usando el archivo `test.http`

El proyecto incluye un archivo `test.http` con pruebas predefinidas. Requiere la extensión **REST Client** en VS Code.

**Pruebas incluidas:**

| # | Descripción | Método | Ruta | Resultado esperado |
|---|-------------|--------|------|-------------------|
| 1 | Verificar servidor | `GET` | `/` | HTML del sitio |
| 2 | Listar mascotas | `GET` | `/mascotas` | 200 + array |
| 3 | Crear mascota (éxito) | `POST` | `/mascotas` | 201 + objeto |
| 4 | Crear mascota (fallo) | `POST` | `/mascotas` | 400 + error |
| 5 | Eliminar mascota (éxito) | `DELETE` | `/mascotas/1` | 200 + objeto |
| 6 | Eliminar mascota (fallo) | `DELETE` | `/mascotas/id-inexistente` | 404 + error |

### Usando curl desde la terminal

```bash
# Listar todas las mascotas
curl -s http://localhost:3000/mascotas | json_pp

# Crear mascota
curl -s -X POST http://localhost:3000/mascotas \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Firulais","especie":"Perro","edad":2,"dueño":"Ana"}'

# Eliminar mascota
curl -s -X DELETE http://localhost:3000/mascotas/1
```

---

## 11. Guía para extender la API

### Agregar un nuevo endpoint (ejemplo: `PUT /mascotas/:id`)

#### Paso 1: Agregar el método al controlador

En `controllers/mascotas.controller.js`, agrega un nuevo método estático a la clase:

```js
/**
 * PUT /mascotas/:id
 * Actualiza una mascota existente.
 */
static updateMascota(req, res) {
    try {
        const { id } = req.params;
        const { nombre, especie, edad, dueño } = req.body;

        // Verificar que la mascota existe
        const mascota = db.prepare('SELECT * FROM mascotas WHERE id = ?').get(id);
        if (!mascota) {
            return res.status(404).json({
                status: 'fail',
                message: `Mascota con ID "${id}" no encontrada.`
            });
        }

        // Validar datos (reutilizar la misma lógica de createMascota)
        // ...

        // Actualizar en la base de datos
        const stmt = db.prepare(`
            UPDATE mascotas
            SET nombre = ?, especie = ?, edad = ?, dueño = ?
            WHERE id = ?
        `);
        stmt.run(nombre.trim(), especie.trim(), parseInt(edad), dueño.trim(), id);

        // Obtener la mascota actualizada
        const mascotaActualizada = db.prepare('SELECT * FROM mascotas WHERE id = ?').get(id);

        res.status(200).json({
            status: 'success',
            message: 'Mascota actualizada exitosamente.',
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
```

#### Paso 2: Registrar la ruta

En `routes/mascotas.routes.js`:

```js
router.put('/:id', MascotasController.updateMascota);
```

#### Paso 3: Agregar prueba en `test.http`

```http
### Actualizar mascota
PUT http://localhost:3000/mascotas/1
Content-Type: application/json

{
    "nombre": "Bobby Jr.",
    "especie": "Perro",
    "edad": 4,
    "dueño": "Juan Pérez"
}
```

---

### Agregar un nuevo campo a la entidad

Si necesitas agregar un campo (por ejemplo, `raza`):

1. **Modificar el esquema SQL** en `data/database.js`:
   ```sql
   CREATE TABLE IF NOT EXISTS mascotas (
       id TEXT PRIMARY KEY,
       nombre TEXT NOT NULL,
       especie TEXT NOT NULL,
       raza TEXT DEFAULT 'Desconocida',  -- Nuevo campo
       edad INTEGER NOT NULL,
       dueño TEXT NOT NULL
   )
   ```

2. **Actualizar los datos iniciales** en `database.js`

3. **Actualizar las validaciones** en `mascotas.controller.js`

4. **Actualizar las queries SQL** en el controlador (INSERT, SELECT, etc.)

> ⚠️ **Nota:** Si ya tienes datos en la base de datos, deberás ejecutar una migración SQL (`ALTER TABLE`) o eliminar el archivo `mascotas.db` para que la tabla se recree con el nuevo esquema.

---

### Agregar un nuevo recurso (ejemplo: `/dueños`)

1. Crear `data/duenos.sql` o agregar la tabla en `database.js`
2. Crear `controllers/duenos.controller.js`
3. Crear `routes/duenos.routes.js`
4. Registrar el router en `server.js`:
   ```js
   import duenosRoutes from './routes/duenos.routes.js';
   app.use('/duenos', duenosRoutes);
   ```

---

## 12. Convenciones del proyecto

### Nomenclatura de archivos

| Tipo | Formato | Ejemplo |
|------|---------|---------|
| Controladores | `{recurso}.controller.js` | `mascotas.controller.js` |
| Rutas | `{recurso}.routes.js` | `mascotas.routes.js` |
| Datos | `{recurso}.data.js` | `mascotas.data.js` |

### Formato de respuestas JSON

| Campo | Tipo | Presente en |
|-------|------|-------------|
| `status` | `"success"`, `"fail"`, `"error"` | Todas las respuestas |
| `message` | `string` | Respuestas de creación, eliminación y errores |
| `data` | `object` o `array` | Respuestas exitosas |

### Convenciones de código

- **Idioma**: Los nombres de variables y mensajes están en **español**
- **Clases**: PascalCase (`MascotasController`)
- **Métodos**: camelCase (`getMascotas`, `createMascota`)
- **Archivos**: kebab-case con puntos (`mascotas.controller.js`)
- **Métodos del controlador**: Estáticos (no requieren instanciación)

---

## 13. Depuración y troubleshooting

### Logs del servidor

El servidor imprime logs útiles en la consola:

| Prefijo | Significado |
|---------|-------------|
| `[Server]` | Mensajes del servidor Express |
| `[Database]` | Mensajes de la capa de datos SQLite |
| `[Error en getMascotas]` | Error capturado en el controlador GET |
| `[Error en createMascota]` | Error capturado en el controlador POST |
| `[Error en deleteMascota]` | Error capturado en el controlador DELETE |
| `[SERVER ERROR]` | Error capturado por el middleware global 500 |

### Inspeccionar la base de datos

Puedes inspeccionar directamente el archivo SQLite con herramientas externas:

```bash
# Usando sqlite3 CLI (si está instalado)
sqlite3 data/mascotas.db "SELECT * FROM mascotas;"

# O usa la extensión SQLite Viewer en VS Code
```

### Resetear la base de datos

Si necesitas empezar con datos limpios:

1. Detén el servidor (`Ctrl + C`)
2. Elimina los archivos de base de datos:
   ```bash
   rm data/mascotas.db data/mascotas.db-shm data/mascotas.db-wal
   ```
3. Reinicia el servidor — la tabla y los datos iniciales se recrearán automáticamente

### Errores comunes en desarrollo

| Error | Causa | Solución |
|-------|-------|----------|
| `SyntaxError: Cannot use import statement` | Falta `"type": "module"` en package.json | Verificar que package.json tenga `"type": "module"` |
| `ERR_MODULE_NOT_FOUND` | Ruta de import incorrecta o falta extensión `.js` | Agregar `.js` al final de los imports locales |
| `SQLITE_ERROR: no such table` | Base de datos corrupta o no inicializada | Eliminar `mascotas.db` y reiniciar |
| `TypeError: db.prepare is not a function` | Import incorrecto de database.js | Verificar que el import sea `import db from '../data/database.js'` |

---

## 14. Dependencias del proyecto

### Dependencias de producción

| Paquete | Versión | Propósito | Documentación |
|---------|---------|-----------|---------------|
| `express` | ^4.19.2 | Framework web HTTP | [expressjs.com](https://expressjs.com/) |
| `better-sqlite3` | ^12.11.1 | Driver SQLite sincrónico | [GitHub](https://github.com/WiseLibs/better-sqlite3) |
| `dotenv` | ^16.4.5 | Carga de variables de entorno desde `.env` | [GitHub](https://github.com/motdotla/dotenv) |

### Dependencias de desarrollo

| Paquete | Versión | Propósito | Documentación |
|---------|---------|-----------|---------------|
| `nodemon` | ^3.1.0 | Recarga automática del servidor al guardar cambios | [nodemon.io](https://nodemon.io/) |

---

> 📖 Para una visión general del proyecto, consulta la [documentación principal](./README.md). Para instrucciones de uso básico, consulta la [guía del usuario](./USUARIO.md).
