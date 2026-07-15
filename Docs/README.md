# 🐾 API de Mascotas — Documentación Principal

> Documentación central de la API RESTful para la gestión de mascotas, construida con **Node.js**, **Express**, **SQLite** y **ES Modules**.

---

## 📚 Índice de Documentación

Este proyecto cuenta con tres documentos de referencia organizados en esta carpeta:

| Documento | Descripción | Audiencia |
|-----------|-------------|-----------|
| [📖 README.md](./README.md) (este archivo) | Visión general del proyecto, arquitectura y referencia de la API | General |
| [👤 USUARIO.md](./USUARIO.md) | Guía práctica para instalar, ejecutar y usar la API | Usuarios finales |
| [🛠️ DESARROLLADOR.md](./DESARROLLADOR.md) | Guía técnica para contribuir, extender y depurar el proyecto | Desarrolladores |

---

## 1. Descripción del Proyecto

La **API de Mascotas** es un servicio web RESTful que permite administrar un registro de mascotas a través de operaciones CRUD (Crear, Leer, Eliminar). Los datos se persisten en una base de datos **SQLite** local mediante la librería `better-sqlite3`, y la aplicación incluye un sitio web integrado para interactuar visualmente con la API.

### Características principales

- ✅ API RESTful con Express y ES Modules
- ✅ Persistencia de datos con SQLite (better-sqlite3)
- ✅ Interfaz web integrada (sitio estático servido desde `/public`)
- ✅ Validación robusta de datos en el controlador
- ✅ Identificadores únicos con `crypto.randomUUID()`
- ✅ Manejo centralizado de errores (404 y 500)
- ✅ Recarga automática en desarrollo con Nodemon
- ✅ Datos iniciales precargados automáticamente

---

## 2. Arquitectura del Proyecto

La aplicación sigue una arquitectura por capas inspirada en el patrón **MVC simplificado** (sin la capa Vista tradicional, ya que la API retorna JSON):

```
┌─────────────────────────────────────────────────────────────┐
│                    Cliente (Navegador / REST Client)         │
│                         ↕ HTTP (JSON)                       │
├─────────────────────────────────────────────────────────────┤
│  server.js — Servidor Express                               │
│  ├── Middleware: express.json(), express.static()            │
│  ├── Archivos estáticos: /public (index.html, app.js, CSS)  │
│  └── Rutas API: /mascotas → mascotas.routes.js              │
├─────────────────────────────────────────────────────────────┤
│  routes/mascotas.routes.js — Capa de Enrutamiento           │
│  └── Mapea métodos HTTP a controladores                     │
├─────────────────────────────────────────────────────────────┤
│  controllers/mascotas.controller.js — Capa de Negocio       │
│  └── Validaciones, lógica CRUD, respuestas HTTP             │
├─────────────────────────────────────────────────────────────┤
│  data/database.js — Capa de Persistencia (SQLite)           │
│  └── Conexión, esquema, datos iniciales                     │
└─────────────────────────────────────────────────────────────┘
```

### Diagrama de flujo de una petición

```mermaid
graph TD
    Cliente["Cliente (Navegador / REST Client)"] -- "Petición HTTP" --> Server["server.js"]
    Server -- "express.json() parsea body" --> Middleware["Middleware"]
    Middleware -- "Prefijo /mascotas" --> Rutas["routes/mascotas.routes.js"]
    Rutas -- "GET /" --> getMascotas["getMascotas()"]
    Rutas -- "POST /" --> createMascota["createMascota()"]
    Rutas -- "DELETE /:id" --> deleteMascota["deleteMascota()"]
    getMascotas --> DB["data/database.js (SQLite)"]
    createMascota --> DB
    deleteMascota --> DB
    DB -- "Resultado" --> Controlador["Controlador construye respuesta JSON"]
    Controlador -- "Respuesta HTTP + JSON" --> Cliente
```

---

## 3. Estructura de Directorios

```text
API-de-mascotas/
├── controllers/
│   └── mascotas.controller.js   # Lógica de negocio: validación y operaciones CRUD
├── data/
│   ├── database.js              # Configuración de SQLite, creación de tabla, datos iniciales
│   ├── mascotas.data.js         # Datos iniciales de referencia (legacy, en memoria)
│   └── mascotas.db              # Archivo de base de datos SQLite (autogenerado)
├── Docs/
│   ├── README.md                # 📖 Esta documentación principal
│   ├── USUARIO.md               # 👤 Guía del usuario
│   └── DESARROLLADOR.md         # 🛠️ Guía del desarrollador
├── public/
│   ├── index.html               # Sitio web integrado (interfaz visual)
│   ├── app.js                   # Lógica del frontend (peticiones a la API)
│   └── styles.css               # Estilos del sitio web
├── routes/
│   └── mascotas.routes.js       # Definición de rutas HTTP → controladores
├── .gitignore                   # Archivos excluidos del repositorio
├── Documentacion.md             # Documentación original (legacy)
├── package.json                 # Configuración del proyecto y dependencias
├── server.js                    # Punto de entrada: inicializa Express y middleware
└── test.http                    # Archivo de pruebas rápidas HTTP (REST Client)
```

---

## 4. Entidad Mascota

Cada registro de mascota en la base de datos contiene los siguientes campos:

| Campo | Tipo | Descripción | Generación |
|-------|------|-------------|------------|
| `id` | `TEXT` (UUID) | Identificador único universal | Autogenerado con `crypto.randomUUID()` |
| `nombre` | `TEXT` | Nombre de la mascota | Obligatorio, proporcionado por el usuario |
| `especie` | `TEXT` | Especie del animal (Perro, Gato, etc.) | Obligatorio, proporcionado por el usuario |
| `edad` | `INTEGER` | Edad en años (número entero ≥ 0) | Obligatorio, proporcionado por el usuario |
| `dueño` | `TEXT` | Nombre del propietario | Obligatorio, proporcionado por el usuario |

### Ejemplo de objeto mascota

```json
{
  "id": "e00940dc-6a68-450e-a4c3-659f8a379461",
  "nombre": "Coco",
  "especie": "Loro",
  "edad": 4,
  "dueño": "Sofía"
}
```

---

## 5. Referencia de la API — Endpoints

### Base URL

```
http://localhost:3000
```

---

### `GET /mascotas` — Obtener todas las mascotas

Retorna la lista completa de mascotas registradas en la base de datos.

| Propiedad | Valor |
|-----------|-------|
| **Método** | `GET` |
| **Ruta** | `/mascotas` |
| **Body requerido** | No |
| **Código de éxito** | `200 OK` |

**Respuesta exitosa:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "1",
      "nombre": "Bobby",
      "especie": "Perro",
      "edad": 3,
      "dueño": "Juan Pérez"
    },
    {
      "id": "2",
      "nombre": "Luna",
      "especie": "Gato",
      "edad": 2,
      "dueño": "María González"
    }
  ]
}
```

---

### `POST /mascotas` — Registrar nueva mascota

Crea un nuevo registro de mascota con un ID único autogenerado.

| Propiedad | Valor |
|-----------|-------|
| **Método** | `POST` |
| **Ruta** | `/mascotas` |
| **Content-Type** | `application/json` |
| **Código de éxito** | `201 Created` |
| **Código de error** | `400 Bad Request` |

**Body requerido:**
```json
{
  "nombre": "Coco",
  "especie": "Loro",
  "edad": 4,
  "dueño": "Sofía"
}
```

**Respuesta exitosa (`201`):**
```json
{
  "status": "success",
  "message": "Mascota registrada exitosamente.",
  "data": {
    "id": "e00940dc-6a68-450e-a4c3-659f8a379461",
    "nombre": "Coco",
    "especie": "Loro",
    "edad": 4,
    "dueño": "Sofía"
  }
}
```

**Respuesta de error (`400`):**
```json
{
  "status": "fail",
  "message": "Datos inválidos: El nombre es obligatorio y debe ser un texto."
}
```

#### Reglas de validación

| Campo | Tipo esperado | Regla |
|-------|---------------|-------|
| `nombre` | `string` | Obligatorio, no vacío |
| `especie` | `string` | Obligatorio, no vacío |
| `edad` | `number` | Obligatorio, entero ≥ 0 |
| `dueño` | `string` | Obligatorio, no vacío |

---

### `DELETE /mascotas/:id` — Eliminar mascota por ID

Elimina una mascota específica de la base de datos.

| Propiedad | Valor |
|-----------|-------|
| **Método** | `DELETE` |
| **Ruta** | `/mascotas/:id` |
| **Parámetro URL** | `id` — UUID de la mascota |
| **Código de éxito** | `200 OK` |
| **Código de error** | `404 Not Found` |

**Respuesta exitosa (`200`):**
```json
{
  "status": "success",
  "message": "Mascota eliminada correctamente.",
  "data": {
    "id": "1",
    "nombre": "Bobby",
    "especie": "Perro",
    "edad": 3,
    "dueño": "Juan Pérez"
  }
}
```

**Respuesta de error (`404`):**
```json
{
  "status": "fail",
  "message": "Mascota con ID \"id-inexistente\" no encontrada."
}
```

---

### `GET /api/status` — Estado del servidor

Verifica que el servidor esté en funcionamiento.

| Propiedad | Valor |
|-----------|-------|
| **Método** | `GET` |
| **Ruta** | `/api/status` |
| **Código de éxito** | `200 OK` |

**Respuesta:**
```json
{
  "status": "success",
  "message": "API de Mascotas en funcionamiento"
}
```

---

## 6. Códigos de Estado HTTP

| Código | Significado | Cuándo se usa |
|--------|-------------|---------------|
| `200 OK` | Éxito | Listar mascotas, eliminar con éxito, status check |
| `201 Created` | Recurso creado | Registro exitoso de nueva mascota |
| `400 Bad Request` | Datos inválidos | Campos faltantes, tipos incorrectos o valores vacíos |
| `404 Not Found` | No encontrado | ID inexistente al eliminar, ruta no definida |
| `500 Internal Server Error` | Error del servidor | Errores inesperados capturados en bloques `try/catch` |

---

## 7. Tecnologías Utilizadas

| Tecnología | Versión | Uso |
|------------|---------|-----|
| **Node.js** | v18+ | Entorno de ejecución |
| **Express** | ^4.19.2 | Framework web HTTP |
| **better-sqlite3** | ^12.11.1 | Base de datos SQLite embebida |
| **dotenv** | ^16.4.5 | Variables de entorno |
| **nodemon** | ^3.1.0 | Recarga automática en desarrollo |
| **ES Modules** | — | Sistema de módulos (`import`/`export`) |

---

## 8. Licencia

Este proyecto se distribuye bajo la licencia **ISC**.
