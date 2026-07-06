# 🐾 API de Mascotas

API RESTful modular en memoria para la gestión de mascotas, construida con **Node.js**, **Express** y **ES Modules**.

---

## ⚙️ Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- npm (viene incluido con Node.js)

---

## 🚀 Instalación y uso

**⚠️ IMPORTANTE: Cada vez que descargues o clones el repositorio, debes ejecutar primero:**

```bash
npm install
```

Esto instala todas las dependencias necesarias (incluyendo `nodemon`).

### Pasos completos:

```bash
# 1. Clonar o descargar el repositorio
git clone https://github.com/j42238882-pixel/API-de-mascotas.git

# 2. Entrar a la carpeta
cd API-de-mascotas

# 3. ⚡ INSTALAR DEPENDENCIAS (obligatorio)
npm install

# 4. Iniciar en modo desarrollo (con recarga automática)
npm run dev

# O iniciar en modo normal
npm start
```

---

## 📡 Endpoints disponibles

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/mascotas` | Obtener todas las mascotas |
| GET | `/api/mascotas/:id` | Obtener mascota por ID |
| POST | `/api/mascotas` | Crear nueva mascota |
| PUT | `/api/mascotas/:id` | Actualizar mascota |
| DELETE | `/api/mascotas/:id` | Eliminar mascota |

---

## ❓ Error frecuente

Si ves este error:
```
'nodemon' no se reconoce como un comando interno o externo
```
**Solución:** Ejecuta `npm install` en la carpeta del proyecto.

---

## 🗂️ Estructura del proyecto

```
API-de-mascotas/
├── controllers/
│   └── mascotas.controller.js
├── routes/
│   └── mascotas.routes.js
├── data/
│   └── mascotas.data.js
├── public/
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── server.js
├── package.json
└── README.md
```
