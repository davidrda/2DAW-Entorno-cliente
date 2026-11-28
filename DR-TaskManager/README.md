# 📋 TaskFlow — Gestor de tareas con eventos JavaScript

TaskFlow es un gestor de tareas tipo **tablero Kanban** hecho con **HTML, CSS y JavaScript puro** (sin librerías ni frameworks).

Además de gestionar tareas, el proyecto funciona como un **laboratorio de eventos del DOM**: cada parte de la página sirve para practicar un tipo de evento distinto (formularios, teclado, ratón, eventos personalizados, propagación, etc.).

> Proyecto de la asignatura **Desarrollo Web en Entorno Cliente** · 2º DAW

---

## 🚀 Cómo ejecutarlo

No necesita instalación ni servidor.

1. Clona o descarga el repositorio.
2. Abre `index.html` en el navegador.

💡 También puedes usar la extensión **Live Server** de VS Code para que la página se recargue sola al guardar cambios.

⚠️ Las tareas se guardan **solo en memoria**: si recargas la página, vuelven las tres tareas de ejemplo.

---

## 📁 Estructura del proyecto

```
DR-TaskManager/
├── index.html        → Estructura de la página (paneles, formulario, tablero…)
├── css/
│   └── estilos.css   → Estilos, colores por prioridad y diseño responsive
└── js/
    └── app.js        → Toda la lógica: datos, renderizado y eventos
```

---

## ✨ Funcionalidades

| Funcionalidad | Cómo se usa |
|---|---|
| ➕ Crear tareas | Escribe un título, elige la prioridad y pulsa **Añadir tarea** |
| 🔀 Mover tareas | Botones **← Anterior** y **Siguiente →** de cada tarjeta |
| 🗑️ Eliminar tareas | Botón **Eliminar** de cada tarjeta |
| ✏️ Editar el título | **Doble clic** sobre el título de una tarea |
| 🔍 Buscar | Escribe en el buscador. No distingue mayúsculas ni tildes (`cafe` encuentra `Café`) |
| 🎚️ Filtrar | Desplegable de prioridad: todas, alta, media o baja |
| 📊 Estadísticas | Total de tareas y cuántas quedan sin completar, siempre actualizado |
| 🧪 Laboratorio de propagación | Muestra el orden en que se disparan los eventos (captura y burbujeo) |
| 🖱️ Seguimiento del puntero | Muestra en tiempo real la posición del ratón, el dedo o el lápiz |
| ⌨️ Atajos de teclado | `/` para ir al buscador · `Escape` para salir de un campo |

---

## 🖥️ Partes de la página (`index.html`)

La página se divide en cinco paneles:

```
┌──────────────────────────┬──────────────────────────┐
│ 1. Nueva tarea           │ 2. Buscar y filtrar      │
│    (formulario)          │    (buscador + filtro)   │
├──────────────────────────┴──────────────────────────┤
│ 3. Tablero de tareas                                │
│    [Pendientes]   [En proceso]   [Completadas]      │
├─────────────────────────────────────────────────────┤
│ 4. Laboratorio de propagación                       │
├─────────────────────────────────────────────────────┤
│ 5. Seguimiento temporal (puntero)                   │
└─────────────────────────────────────────────────────┘
```

1. **Nueva tarea**: formulario con título (máximo 80 caracteres y contador en vivo), prioridad y botones *Añadir* y *Limpiar*. Debajo hay una zona de mensajes (`#mensaje`) para avisar al usuario.
2. **Buscar y filtrar**: buscador por título, filtro por prioridad y las estadísticas (`#estadisticas`).
3. **Tablero de tareas**: tres columnas, una por estado. Cada columna tiene un atributo `data-estado` y una lista con el mismo `id` que el estado (`#pendiente`, `#en-proceso`, `#completada`).
4. **Laboratorio de propagación**: tres elementos anidados (`#exterior` → `#interior` → `#objetivo`) y un registro (`#registro`) donde se apunta cada evento.
5. **Seguimiento temporal**: botones para activar y desactivar el seguimiento del puntero.

♿ Las zonas que cambian solas (`#mensaje`, `#estadisticas` y `#registro`) llevan `aria-live="polite"` para que los lectores de pantalla anuncien los cambios.

---

## 🧠 Cómo funciona el código (`js/app.js`)

### 1️⃣ Datos y estado de la aplicación

| Variable | Qué guarda |
|---|---|
| `tareas` | Array de objetos `{ id, titulo, prioridad, estado }`. Es la **única fuente de verdad** |
| `estados` | Orden de las columnas: `['pendiente', 'en-proceso', 'completada']` |
| `siguienteId` | Contador para dar un `id` único a cada tarea nueva |
| `busqueda` | Texto que se está buscando, ya normalizado |
| `seguimiento` | `AbortController` del seguimiento del puntero (o `null` si está apagado) |

💡 **Idea clave:** el HTML de las tareas nunca se modifica a mano. Primero se cambia el array `tareas` y después se llama a `renderizar()`, que vuelve a pintar el tablero a partir de los datos.

```
Acción del usuario → se modifica el array tareas → renderizar() → el DOM se actualiza
```

### 2️⃣ Funciones auxiliares

| Función | Qué hace |
|---|---|
| `$(selector)` | Atajo de `document.querySelector()` para escribir menos |
| `avisar(texto)` | Escribe un mensaje en la zona `#mensaje` |
| `normalizarTexto(texto)` | Quita tildes, pasa a minúsculas y quita espacios. **Conserva la ñ** (si no, `año` y `ano` serían iguales) |
| `debounce(fn, ms)` | Devuelve una versión de `fn` que solo se ejecuta cuando el usuario **deja de** dispararla durante `ms` milisegundos |
| `throttle(fn, ms)` | Devuelve una versión de `fn` que se ejecuta **como mucho una vez** cada `ms` milisegundos |

`debounce` y `throttle` usan **closures** (clausuras): la función que devuelven "recuerda" su variable interna (`id` o `ultimo`) entre una llamada y otra.

| | Debounce | Throttle |
|---|---|---|
| Analogía | El ascensor que espera a que deje de entrar gente para cerrar | Un grifo que gotea a ritmo fijo, por mucho que lo abras |
| Uso en el proyecto | Buscador (espera 300 ms) | Movimiento del puntero (cada 200 ms) |

### 3️⃣ Renderizado: `renderizar()`

1. Vacía las tres columnas con `replaceChildren()`.
2. Recorre `tareas` y se salta las que no pasan el **filtro de prioridad** o la **búsqueda**.
3. Por cada tarea crea una tarjeta `<article class="tarea">` con:
   - `data-id` y `data-prioridad` (el CSS usa `data-prioridad` para el color del borde).
   - El título (`<h4>`) y la prioridad.
   - Los botones *Anterior*, *Siguiente* y *Eliminar*, cada uno con su `data-accion`.
   - *Anterior* se desactiva en la primera columna y *Siguiente* en la última.
4. Coloca la tarjeta en la columna de su estado.
5. Llama a `notificarCambio()` para actualizar las estadísticas.

✅ El título se escribe con `textContent`, no con `innerHTML`, así que aunque alguien escriba `<script>` en una tarea, se muestra como texto y no se ejecuta (protección contra **XSS**).

### 4️⃣ Eventos personalizados: `notificarCambio()`

- Crea un `CustomEvent` llamado `tareas:cambiadas` con el total de tareas y las no completadas en `event.detail`.
- Lo lanza desde `#tablero` con `dispatchEvent()`. Como tiene `bubbles: true`, sube hasta `document`.
- Un listener en `document` lo recibe y actualiza `#estadisticas`.

💡 Así el código que cambia las tareas no necesita saber quién muestra las estadísticas: solo "avisa" de que algo ha cambiado.

### 5️⃣ Formulario

| Evento | Elemento | Qué hace |
|---|---|---|
| `submit` | `#formulario` | Evita la recarga con `preventDefault()`, valida el título, añade la tarea como *pendiente*, limpia el formulario y vuelve a pintar |
| `input` | `#titulo` | Actualiza el contador `x/80` |
| `reset` | `#formulario` | Pone el contador a `0/80` |
| `focus` | `#titulo` | Muestra una ayuda |
| `blur` | `#titulo` | Avisa si el título se ha quedado vacío |

### 6️⃣ Búsqueda y filtro

| Evento | Elemento | Qué hace |
|---|---|---|
| `input` | `#buscar` | Llama a `buscarConRetraso` (con **debounce** de 300 ms) para no repintar en cada tecla |
| `change` | `#filtro` | Vuelve a pintar el tablero con la nueva prioridad |

### 7️⃣ Delegación de eventos en el tablero

En lugar de poner un listener en **cada botón** de cada tarjeta, hay **un solo listener** en `#tablero`:

```
click en un botón → el evento sube (burbujeo) → lo recoge #tablero
                                              → closest('button[data-accion]')
                                              → closest('.tarea') → data-id
                                              → se aplica la acción al array
```

| Evento | Qué hace |
|---|---|
| `click` | Busca el botón pulsado con `closest()`, comprueba con `contains()` que está dentro del tablero, lee `data-accion` y mueve o elimina la tarea |
| `dblclick` | Si se hace doble clic en un título, pide el nuevo título con `prompt()` (máximo 80 caracteres) |

✅ **Ventaja:** las tarjetas se borran y se crean en cada `renderizar()`, y aun así funcionan sin volver a añadir listeners.

### 8️⃣ Teclado

Un listener `keydown` en `document` gestiona los atajos:

- `Escape`: si estás en un `input` o `select`, sale del campo (`blur()`).
- `/`: lleva el foco al buscador.

### 9️⃣ Laboratorio de propagación

A `#exterior`, `#interior` y `#objetivo` se les añaden **dos listeners de `click`**:

- Uno en fase de **captura** (`{ capture: true }`): el evento baja desde fuera hacia dentro.
- Otro en fase de **burbujeo** (el normal): el evento sube desde dentro hacia fuera.

La función `registrar(etiqueta)` devuelve el listener (otro closure) y apunta en `#registro` la fase (`event.eventPhase`), el `target` (quién recibió el clic) y el `currentTarget` (quién está escuchando ahora).

Al pulsar **Objetivo** se ve el recorrido completo:

```
exterior Captura → interior Captura → objetivo (fase 2) → interior Burbujeo → exterior Burbujeo
```

El botón **Limpiar registro** vacía la lista.

### 🔟 Seguimiento del puntero

- **Activar**: crea un `AbortController` y añade un listener `pointermove` a `document`, limitado con **throttle** (200 ms) y marcado como `passive: true` (el navegador sabe que no se va a llamar a `preventDefault()` y puede ir más fluido).
- **Desactivar**: `desactivarSeguimieto()` llama a `abort()`, que **quita el listener de golpe** sin necesitar `removeEventListener()`.
- `pointermove` funciona con ratón, pantalla táctil y lápiz (`event.pointerType`).

### 1️⃣1️⃣ Ventana

- `resize` en `window`: muestra el ancho actual de la ventana en la cabecera (`#pantalla`).

---

## 🎨 Estilos (`css/estilos.css`)

- `:root` define la fuente, el color del texto y el fondo de toda la página.
- La página (`main`) usa **CSS Grid** con dos columnas y el tablero, con tres.
- Cada tarjeta cambia el color de su borde según `data-prioridad` (selector `.tarea[data-prioridad=alta]`).
- **Responsive:** por debajo de 750 px, los paneles y las columnas se colocan uno debajo de otro.
- La transición de color de los botones solo se aplica si el usuario no ha pedido movimiento reducido (`prefers-reduced-motion`).

---

## 📚 Conceptos de JavaScript que se practican

- `const` / `let` y modo estricto (`'use strict'`)
- Arrays, objetos y métodos de arrays (`filter`, `find`, `findIndex`, `splice`, `indexOf`)
- Funciones tradicionales y funciones flecha
- Manipulación del DOM (`createElement`, `append`, `prepend`, `replaceChildren`, `textContent`)
- `addEventListener()` y el objeto `event`
- `event.target` frente a `event.currentTarget`
- `closest()` y `contains()`
- Atributos `data-*` y `dataset`
- Delegación de eventos
- Captura y burbujeo
- `CustomEvent` y `dispatchEvent()`
- Temporizadores (`setTimeout`, `clearTimeout`) y closures
- Debounce y throttle
- `AbortController` para quitar listeners
- Normalización de texto Unicode (`normalize('NFD')`)
