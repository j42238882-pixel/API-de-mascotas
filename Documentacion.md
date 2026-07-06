# Documentación de la API de Mascotas (En Memoria)

Esta API proporciona endpoints para la administración modular de mascotas utilizando persistencia en memoria temporal (dentro del tiempo de vida del proceso de Node.js). Está construida sobre Node.js y Express usando módulos ES (ES Modules).

---

## 1. Arquitectura del Proyecto

La aplicación adopta una arquitectura desacoplada por capas (patrón MVC simplificado para APIs REST, omitiendo la capa de Vista), lo cual separa claramente las responsabilidades del sistema en tres capas principales:

1. **Capa de Enrutamiento (Routes):** Se encarga de interceptar las solicitudes HTTP entrantes y redirigirlas al controlador adecuado según el endpoint y el método HTTP.
2. **Capa de Controladores (Controllers):** Contiene la lógica de negocio. Recibe los parámetros de la solicitud, realiza validaciones de datos, interactúa con la capa de persistencia (memoria) y retorna la respuesta HTTP estructurada.
3. **Capa de Datos (Data):** Simula la base de datos de persistencia. Contiene la colección en memoria (`Array`) que almacena las instancias de las mascotas durante el ciclo de vida del servidor.

### Diagrama de la Arquitectura y Flujo

```mermaid
graph TD
    Cliente["Cliente (Navegador/REST Client)"] -- "Petición HTTP (GET, POST, DELETE)" --> Server["server.js (Servidor Principal)"]
    Server -- "Middleware & Prefijo /mascotas" --> Rutas["routes/mascotas.routes.js"]
    Rutas -- "Deriva según endpoint y método" --> Controlador["controllers/mascotas.controller.js"]
    Controlador -- "Valida datos y consulta/modifica" --> Memoria["data/mascotas.data.js (En Memoria)"]
    Memoria -- "Devuelve datos" --> Controlador
    Controlador -- "Responde con JSON y código de estado" --> Cliente
```

---

## 2. Estructura de Directorios

El proyecto está organizado de la siguiente manera:

```text
api-mascotas/
├── controllers/
│   └── mascotas.controller.js   # Lógica de negocio y validación de las mascotas
├── data/
│   └── mascotas.data.js         # Simulación de la base de datos en memoria (Array inicial)
├── routes/
│   └── mascotas.routes.js       # Definición de rutas y redirección a controladores
├── .env                         # Variables de entorno (puerto, ambiente)
├── .gitignore                   # Archivos excluidos del control de versiones (node_modules, .env)
├── Documentacion.md             # Esta documentación
├── package.json                 # Configuración de dependencias y scripts del proyecto
├── server.js                    # Punto de entrada de la aplicación (inicializa Express)
└── test.http                    # Archivo de pruebas rápidas para solicitudes HTTP
```

### Descripción Detallada de Archivos Clave:
*   **[server.js](file:///c:/Users/HP/Desktop/proyecto/api-mascotas/server.js):** Configura el servidor de Express, carga variables de entorno de [.env](file:///c:/Users/HP/Desktop/proyecto/api-mascotas/.env), define middlewares de parseo JSON y de manejo de errores, y pone el servidor en escucha.
*   **[mascotas.routes.js](file:///c:/Users/HP/Desktop/proyecto/api-mascotas/routes/mascotas.routes.js):** Agrupa los endpoints relacionados con mascotas en un enrutador de Express (`express.Router()`).
*   **[mascotas.controller.js](file:///c:/Users/HP/Desktop/proyecto/api-mascotas/controllers/mascotas.controller.js):** Clase `MascotasController` con métodos estáticos para procesar las peticiones HTTP (`GET`, `POST`, `DELETE`). Aquí residen las validaciones de campos obligatorios como el nombre, la especie, la edad y el dueño.
*   **[mascotas.data.js](file:///c:/Users/HP/Desktop/proyecto/api-mascotas/data/mascotas.data.js):** Almacena un array `mascotas` exportable precargado con tres elementos iniciales de ejemplo.

---

## 3. ¿Cómo Funciona el Flujo de una Petición?

Tomemos como ejemplo la creación de una mascota mediante un **`POST /mascotas`**:
1. El **Cliente** envía un request HTTP con un cuerpo JSON al servidor (ej. `http://localhost:3000/mascotas`).
2. **`server.js`** recibe la petición, su middleware `express.json()` procesa el JSON del cuerpo y lo adjunta a `req.body`, luego deriva la petición al router `/mascotas`.
3. El enrutador **`mascotas.routes.js`** detecta que es un método `POST` en la ruta `/` (que equivale a `/mascotas/` completo) y ejecuta el método `MascotasController.createMascota`.
4. El controlador **`mascotas.controller.js`**:
    * Extrae `nombre`, `especie`, `edad` y `dueño` del body.
    * Valida que ninguno esté vacío y que tengan los tipos de datos correctos (ej: edad número entero positivo). Si falla, retorna `400 Bad Request`.
    * Genera un identificador único usando `crypto.randomUUID()`.
    * Inserta la nueva mascota al array importado de `mascotas.data.js` con `.push()`.
    * Retorna una respuesta con estado `201 Created` y los datos del recurso nuevo.

---

## 4. Estructura de la Entidad Mascota

Cada objeto mascota cuenta con las siguientes propiedades:

*   `id` (String): Identificador único universal autogenerado con `crypto.randomUUID()`.
*   `nombre` (String): Nombre descriptivo de la mascota.
*   `especie` (String): Categoría biológica (ej: Perro, Gato, Ave, etc.).
*   `edad` (Number): Años enteros de la mascota.
*   `dueño` (String): Propietario responsable.

---

## 5. Endpoints de la API

### 1. Obtener todas las mascotas
*   **Ruta**: `GET /mascotas`
*   **Código de respuesta**: `200 OK`
*   **Respuesta de ejemplo (JSON)**:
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
        }
      ]
    }
    ```

### 2. Registrar nueva mascota
*   **Ruta**: `POST /mascotas`
*   **Cuerpo (JSON)**:
    ```json
    {
      "nombre": "Coco",
      "especie": "Loro",
      "edad": 4,
      "dueño": "Sofía"
    }
    ```
*   **Código de respuesta**: `201 Created` (Éxito) o `400 Bad Request` (Datos incompletos o erróneos).
*   **Respuesta de ejemplo (JSON)**:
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

### 3. Eliminar mascota por ID
*   **Ruta**: `DELETE /mascotas/:id`
*   **Código de respuesta**: `200 OK` (Éxito) o `404 Not Found` (ID no encontrado).
*   **Respuesta de ejemplo (JSON)**:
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

---

## 6. Códigos de Estado HTTP Utilizados

*   **`200 OK` (Éxito)**: La petición ha tenido éxito y se devuelve el recurso solicitado (ej: listar y eliminar con éxito).
*   **`201 Created` (Creado)**: La petición se ha completado correctamente y se ha creado un nuevo recurso en memoria (ej: registro de mascota).
*   **`400 Bad Request` (Datos inválidos)**: La petición no pudo ser procesada debido a que los datos provistos en el cuerpo (body) son incorrectos, faltantes o tienen un tipo incorrecto.
*   **`404 Not Found` (No encontrado)**: El servidor no ha encontrado el recurso solicitado por el identificador provisto (ej: ID inexistente en borrado).
*   **`500 Internal Server Error` (Error interno)**: El servidor encontró una condición inesperada que le impidió completar la petición. Se maneja de manera segura dentro de bloques `try/catch`.

---

## 7. Instrucciones para Levantar la API

### Instalación
Asegúrate de instalar los paquetes definidos en `package.json`:
```powershell
npm install
```

### Ejecutar el servidor
Debido a políticas de restricción de PowerShell en Windows, evita usar `npm run dev` directamente si te arroja error. En su lugar, usa el comando nativo de comandos de Windows:

*   **Opción recomendada (con auto-recarga en cambios):**
    ```powershell
    npm.cmd run dev
    ```
*   **Opción alternativa (ejecución directa de Node):**
    ```powershell
    node server.js
    ```
