# 👤 Guía del Usuario — API de Mascotas

> Esta guía está diseñada para usuarios que desean instalar, ejecutar y utilizar la API de Mascotas sin necesidad de conocimientos técnicos avanzados.

---

## 📚 Tabla de Contenido

1. [¿Qué es esta API?](#1-qué-es-esta-api)
2. [Requisitos previos](#2-requisitos-previos)
3. [Instalación paso a paso](#3-instalación-paso-a-paso)
4. [Iniciar el servidor](#4-iniciar-el-servidor)
5. [Usar la interfaz web](#5-usar-la-interfaz-web)
6. [Usar la API desde herramientas externas](#6-usar-la-api-desde-herramientas-externas)
7. [Ejemplos prácticos](#7-ejemplos-prácticos)
8. [Solución de problemas frecuentes](#8-solución-de-problemas-frecuentes)
9. [Preguntas frecuentes (FAQ)](#9-preguntas-frecuentes-faq)

---

## 1. ¿Qué es esta API?

La **API de Mascotas** es una aplicación web que te permite gestionar un registro de mascotas. Con ella puedes:

- 📋 **Ver** todas las mascotas registradas
- ➕ **Agregar** nuevas mascotas con su nombre, especie, edad y dueño
- 🗑️ **Eliminar** mascotas que ya no necesites en el registro

La aplicación guarda los datos en una base de datos local (SQLite), lo que significa que tus mascotas **se mantienen guardadas** incluso si cierras y vuelves a abrir el servidor.

---

## 2. Requisitos previos

Antes de empezar, necesitas tener instalado:

### Node.js (versión 18 o superior)

1. Ve a [https://nodejs.org/](https://nodejs.org/)
2. Descarga la versión **LTS** (recomendada)
3. Instálalo siguiendo el asistente (acepta todas las opciones por defecto)
4. Para verificar que se instaló correctamente, abre una terminal y escribe:

```bash
node --version
```

Deberías ver algo como `v18.x.x` o superior.

---

## 3. Instalación paso a paso

### Opción A: Descargar desde GitHub

1. Ve al repositorio: [https://github.com/j42238882-pixel/API-de-mascotas](https://github.com/j42238882-pixel/API-de-mascotas)
2. Haz clic en el botón verde **"Code"** → **"Download ZIP"**
3. Descomprime el archivo ZIP en la carpeta que prefieras

### Opción B: Clonar con Git

Si tienes Git instalado, abre una terminal y ejecuta:

```bash
git clone https://github.com/j42238882-pixel/API-de-mascotas.git
```

### Instalar dependencias (⚠️ OBLIGATORIO)

> **Importante**: Cada vez que descargues o clones el proyecto, debes ejecutar este comando una vez:

Abre una terminal dentro de la carpeta del proyecto y ejecuta:

```bash
npm install
```

Este comando descarga todas las librerías necesarias para que la API funcione. Solo necesitas ejecutarlo una vez (a menos que borres la carpeta `node_modules`).

---

## 4. Iniciar el servidor

Una vez instaladas las dependencias, tienes dos formas de iniciar el servidor:

### 🟢 Modo desarrollo (recomendado)

Este modo recarga automáticamente el servidor cuando haces cambios en los archivos:

```bash
npm run dev
```

### 🔵 Modo normal

Inicia el servidor sin recarga automática:

```bash
npm start
```

### ¿Cómo sé que funciona?

Cuando el servidor esté activo, verás estos mensajes en la terminal:

```
[Database] Base de datos SQLite conectada correctamente.
[Server] Servidor corriendo en http://localhost:3000
```

**¡Listo!** Ahora puedes abrir tu navegador y visitar: **http://localhost:3000**

### ⏹️ Detener el servidor

Para detener el servidor, presiona **`Ctrl + C`** en la terminal donde se está ejecutando.

---

## 5. Usar la interfaz web

La API incluye un **sitio web integrado** para que no necesites usar herramientas externas. Solo abre tu navegador y ve a:

```
http://localhost:3000
```

Desde ahí podrás:

| Acción | Cómo hacerlo |
|--------|--------------|
| **Ver mascotas** | Las mascotas aparecen automáticamente en la página |
| **Agregar mascota** | Llena el formulario con nombre, especie, edad y dueño, y haz clic en el botón de enviar |
| **Eliminar mascota** | Haz clic en el botón de eliminar junto a la mascota que deseas borrar |

---

## 6. Usar la API desde herramientas externas

Si prefieres usar la API directamente (sin el sitio web), puedes hacerlo con cualquier herramienta HTTP:

- **Navegador web** (solo para consultas GET)
- **Postman** — [Descargar Postman](https://www.postman.com/downloads/)
- **Thunder Client** — Extensión para VS Code
- **REST Client** — Extensión para VS Code (usa el archivo `test.http` incluido)
- **curl** — Desde la terminal

### URL base

Todas las peticiones se hacen a:

```
http://localhost:3000
```

---

## 7. Ejemplos prácticos

### 📋 Ver todas las mascotas

**Desde el navegador:** simplemente visita `http://localhost:3000/mascotas`

**Desde la terminal (curl):**
```bash
curl http://localhost:3000/mascotas
```

**Resultado esperado:**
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
    },
    {
      "id": "3",
      "nombre": "Rocky",
      "especie": "Perro",
      "edad": 5,
      "dueño": "Carlos Muñoz"
    }
  ]
}
```

---

### ➕ Agregar una nueva mascota

**Desde la terminal (curl):**
```bash
curl -X POST http://localhost:3000/mascotas -H "Content-Type: application/json" -d "{\"nombre\": \"Coco\", \"especie\": \"Loro\", \"edad\": 4, \"dueño\": \"Sofía\"}"
```

**Desde Postman:**
1. Método: **POST**
2. URL: `http://localhost:3000/mascotas`
3. En la pestaña **Body** → selecciona **raw** → tipo **JSON**
4. Escribe el cuerpo:
```json
{
  "nombre": "Coco",
  "especie": "Loro",
  "edad": 4,
  "dueño": "Sofía"
}
```
5. Haz clic en **Send**

**Resultado esperado (`201 Created`):**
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

> **Nota:** El `id` se genera automáticamente, será diferente cada vez.

---

### 🗑️ Eliminar una mascota

Para eliminar una mascota, necesitas conocer su **ID**. Puedes obtenerlo consultando la lista de mascotas.

**Desde la terminal (curl):**
```bash
curl -X DELETE http://localhost:3000/mascotas/1
```

**Desde Postman:**
1. Método: **DELETE**
2. URL: `http://localhost:3000/mascotas/1` (reemplaza `1` con el ID real)
3. Haz clic en **Send**

**Resultado esperado (`200 OK`):**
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

**Si el ID no existe (`404 Not Found`):**
```json
{
  "status": "fail",
  "message": "Mascota con ID \"999\" no encontrada."
}
```

---

### ✅ Verificar que el servidor funciona

```bash
curl http://localhost:3000/api/status
```

**Resultado:**
```json
{
  "status": "success",
  "message": "API de Mascotas en funcionamiento"
}
```

---

## 8. Solución de problemas frecuentes

### ❌ Error: `'nodemon' no se reconoce como un comando`

**Causa:** No se instalaron las dependencias.

**Solución:** Ejecuta `npm install` en la carpeta del proyecto.

---

### ❌ Error: `EADDRINUSE: address already in use :::3000`

**Causa:** El puerto 3000 ya está siendo usado por otra aplicación (o por otra instancia de este servidor).

**Solución:**
1. Cierra la otra instancia del servidor (busca la terminal donde se ejecuta y presiona `Ctrl + C`)
2. O cambia el puerto: crea un archivo `.env` en la raíz del proyecto con:
   ```
   PORT=4000
   ```
   Luego visita `http://localhost:4000` en lugar de `http://localhost:3000`

---

### ❌ Error: `Cannot find module 'express'`

**Causa:** Las dependencias no están instaladas.

**Solución:** Ejecuta `npm install` en la carpeta del proyecto.

---

### ❌ Error de política de ejecución en PowerShell (Windows)

**Causa:** PowerShell restringe la ejecución de scripts.

**Solución:** Usa uno de estos comandos alternativos:
```powershell
npm.cmd run dev
```
O ejecuta directamente:
```powershell
node server.js
```

---

### ❌ La página web no muestra las mascotas

**Posibles causas:**
1. El servidor no está corriendo → Verifica que veas el mensaje `Servidor corriendo en http://localhost:3000` en la terminal
2. Estás visitando una URL incorrecta → Asegúrate de ir a `http://localhost:3000`
3. Error de red → Revisa la consola del navegador (`F12` → pestaña `Console`)

---

## 9. Preguntas frecuentes (FAQ)

### ¿Los datos se pierden al cerrar el servidor?

**No.** Los datos se guardan en un archivo de base de datos SQLite (`data/mascotas.db`). Al reiniciar el servidor, todos tus datos seguirán ahí.

### ¿Puedo cambiar el puerto del servidor?

**Sí.** Crea un archivo `.env` en la raíz del proyecto con:
```
PORT=4000
```
Luego reinicia el servidor.

### ¿Puedo usar esta API desde otra computadora en mi red?

**Sí**, pero deberás usar la dirección IP de tu computadora en lugar de `localhost`. Por ejemplo: `http://192.168.1.100:3000`. Asegúrate de que el firewall permita conexiones en el puerto correspondiente.

### ¿Qué datos vienen precargados?

La base de datos viene con 3 mascotas de ejemplo:

| ID | Nombre | Especie | Edad | Dueño |
|----|--------|---------|------|-------|
| 1 | Bobby | Perro | 3 | Juan Pérez |
| 2 | Luna | Gato | 2 | María González |
| 3 | Rocky | Perro | 5 | Carlos Muñoz |

### ¿Puedo tener más de un servidor corriendo al mismo tiempo?

**Sí**, pero cada uno debe usar un puerto diferente. Cambia el puerto con la variable de entorno `PORT`.

---

> 📖 Para información técnica más detallada, consulta la [documentación principal](./README.md) o la [guía del desarrollador](./DESARROLLADOR.md).
