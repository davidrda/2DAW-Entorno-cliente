'use strict';

const $ = selector => document.querySelector(selector);

const tareas = [

    {
        id: 1,
        titulo: 'Preparar documentación',
        prioridad: 'alta',
        estado: 'pendiente'
    },

    {
        id: 2,
        titulo: 'Revisar página web',
        prioridad: 'media',
        estado: 'en-proceso'
    },

    {
        id: 3,
        titulo: 'Enviar presupuesto',
        prioridad: 'baja',
        estado: 'completada'
    }

];

let siguienteId = 4;

let busqueda = '';

let seguimiento = null;

const estados = [
    'pendiente',
    'en-proceso',
    'completada'
];

function avisar(texto) {

    $('#mensaje').textContent = texto;

}

function normalizarTexto(texto) {

    return texto

        .replace(/ñ/g, '\uE000')
        .replace(/Ñ/g, '\uE001')

        .normalize('NFD')

        .replace(/[\u0300-\u036f]/g, '')

        .replace(/\uE000/g, 'ñ')
        .replace(/\uE001/g, 'ñ')

        .toLocaleLowerCase('es')

        .trim();

}

// Espera a que el usuario deje de hacer algo y ejecuta una sola vez
function debounce(fn, ms) {

    let id;

    return (...args) => {

        clearTimeout(id);

        id = setTimeout(() => {

            fn(...args);

        }, ms);

    };

}

// Deja pasar como mucho una ejecución cada X ms, ignorando el resto
function throttle(fn, ms) {

    let ultimo = 0;

    return (...args) => {

        const ahora = Date.now();

        if (ahora - ultimo >= ms) {

            ultimo = ahora;

            fn(...args);

        }

    };

}

function notificarCambio() {

    const total = tareas.length;

    const tareasNoCompletadas = tareas.filter(
        tarea => tarea.estado !== 'completada'
    );

    const evento = new CustomEvent('tareas:cambiadas', {

        bubbles: true,

        detail: {
            total: total,
            noCompletadas: tareasNoCompletadas.length
        }

    });

    $('#tablero').dispatchEvent(evento);

}

document.addEventListener('tareas:cambiadas', event => {

   $('#estadisticas').textContent =
      `Total: ${event.detail.total} - ` +
      `Sin completar:  ${event.detail.noCompletadas}`;

});

function renderizar() {

    for (const estado of estados) {

        $('#' + estado).replaceChildren();

    }

    const filtro = $('#filtro').value;

    for (const tarea of tareas) {

        if (
            filtro !== 'todas' &&
            tarea.prioridad !== filtro
        ) {
            continue;
        }

        if (
            !normalizarTexto(tarea.titulo)
                .includes(busqueda)
        ) {
            continue;
        }

        const tarjeta = document.createElement('article');

        tarjeta.className = 'tarea';

        tarjeta.dataset.id = tarea.id;

        tarjeta.dataset.prioridad = tarea.prioridad;

        const titulo = document.createElement('h4');

        titulo.textContent = tarea.titulo;

        tarjeta.append(titulo);

        const detalle = document.createElement('small');

        detalle.textContent =
            'Prioridad: ' + tarea.prioridad;

        tarjeta.append(
            detalle,
            document.createElement('br')
        );

        for (const [accion, texto] of [

            ['anterior', '← Anterior'],
            ['siguiente', 'Siguiente →'],
            ['eliminar', 'Eliminar']

        ]) {

            const boton = document.createElement('button');

            boton.type = 'button';

            boton.dataset.accion = accion;

            boton.textContent = texto;

            const indice = estados.indexOf(tarea.estado);

            boton.disabled = (

                (accion === 'anterior' && indice === 0) ||

                (
                    accion === 'siguiente' &&
                    indice === estados.length - 1
                )

            );

            tarjeta.append(boton);

        }

        $('#' + tarea.estado).append(tarjeta);

    }

    notificarCambio();

}

$('#formulario').addEventListener('submit', event => {

    // Cancela el comportamiento por defecto que el navegador tiene para ese evento,
    // para que hagas tu lo que quieras en su lugar
    event.preventDefault();

    const titulo = $('#titulo').value.trim();

    // Si no hay título:
    if (!titulo) {

        avisar('Introduce un título válido');

        $('#titulo').focus();

        return;

    }

    // Si hay, se crea la tarea y se inserta en el array tareas
    tareas.push({

        id: siguienteId++,

        titulo,

        prioridad: $('#prioridad').value,

        estado: 'pendiente'

    });

    // Después se borra el formulario, el contador se pone a 0, notifica, renderiza y resalta el título
    $('#formulario').reset();

    $('#contador').textContent = '0/80';

    avisar('Tarea añadida correctamente');

    renderizar();

    $('#titulo').focus();

});

const buscarConRetraso = debounce(texto => {

    busqueda = normalizarTexto(texto);

    renderizar();

}, 300);

$('#buscar').addEventListener('input', event => {

    const texto = event.target.value;

    buscarConRetraso(texto);

});

$('#filtro').addEventListener('change', renderizar);

$('#tablero').addEventListener('click', event => {

    // Descartar clicks que no sean de un elemento
    if (!(event.target instanceof Element)) {
        return;
    }

    // ¿Hice clic en un botón de accióm, o en algo dentro de uno?
    // Si sí -> botón es ese botón.   Si no -> null e ignora el clic
    const boton = event.target.closest(
        'button[data-accion]'
    );

    // Diferencia entre target y currentTarget:
    // target: el elemento que recibió el click, es distinto siempre
    // currentTarget: El elemento con el addEventListener (en este caso #tablero)
    if (
        !boton ||
        !event.currentTarget.contains(boton) // comprueba que se haya pulsado un botón dentro del tablero
    ) {
        return;
    }

    const tarjeta = boton.closest('.tarea');

    if (
        !tarjeta ||
        !event.currentTarget.contains(tarjeta) // comprueba que se haya pulsado una tarjeta dentro del tablero
    ) {
        return;
    }

    const id = Number(tarjeta.dataset.id);

    const indice = tareas.findIndex(
        tarea => tarea.id === id
    );

    if (indice < 0) {
        return;
    }

    const accion = boton.dataset.accion;

    if (accion === 'eliminar') {

        tareas.splice(indice, 1);

        avisar('Tarea eliminada correctamente');

    }

    else if (
        accion === 'anterior' ||
        accion === 'siguiente'
    ) {

        const actual = estados.indexOf(
            tareas[indice].estado
        );

        const desplazamiento =
            accion === 'siguiente' ? 1 : -1;

        const nuevoIndice = actual + desplazamiento;

        if (
            nuevoIndice < 0 ||
            nuevoIndice >= estados.length
        ) {

            return;

        }

        tareas[indice].estado = estados[nuevoIndice];

        avisar('Acción realizada: ' + accion);

    }

    else {

        return;

    }

    renderizar();

});

$('#tablero').addEventListener('dblclick', event => {

    const titulo = event.target.closest('.tarea h4');

    if(!titulo || !$('#tablero').contains(titulo)) {
        return;
    }

    const tarea = tareas.find(
        t => t.id === Number(titulo.closest('.tarea').dataset.id
    )
    );

    if(!tarea){
        return;
    }

    const nuevo = prompt('Nuevo título: ', tarea.titulo);

    if (nuevo === null || !nuevo.trim()) {
        return;
    }

    tarea.titulo = nuevo.trim().slice(0,80);

    renderizar();

    avisar('Título actualizado');

});

// Listener de teclado, que añade atajos de teclado
document.addEventListener('keydown', event => {

    if ( event.key === "Escape"  &&
        document.activeElement.matches('input,select') // Si pulsas ESC y tienes el foco en un input o select
     ) {
        document.activeElement.blur(); // Quita el foco del elemento
        return;
     }

     if (event.key === '/'){ // Si pulsas /, se focusea el buscar tarea
        event.preventDefault();
        $('#buscar').focus();
     }

    // Calcula si estas escribiendo en algún sitio (formulario o elemento editable)
    // Sirve para que los atajos no interfieran con combinaciones de navegador
    const editando =
          event.target.matches('input,textarea,select') ||
          event.target.isContentEditable;

    if ( editando ||
           event.altKey ||
           event.ctrlKey ||
           event.metaKey
     )     {
        return;
     }

});

$('#titulo').addEventListener('input', event => {
    $('#contador').textContent =
        event.target.value.length + '/80';
});

$('#formulario').addEventListener('reset', () => {
    $('#contador').textContent = '0/80';
});

$('#titulo').addEventListener('focus', () => {
    avisar('Escribe un título y pulsa añadir');
});

// Cuando quitas foco al título:
$('#titulo').addEventListener('blur', () => {

    if (!$('#titulo').value.trim()){ // Si está vacío
        avisar('No puedes dejar un título vacío');
    } else { // Si tiene texto
       avisar('');
    }

});

function registrar(etiqueta){

    return event => {

        const li = document.createElement('li');

        li.textContent = `${etiqueta} | ` +
        `fase=${event.eventPhase} | ` +
        `target=${event.target.id} | ` +
        `currentTarget=${event.currentTarget.id}  `;

        $('#registro').prepend(li);
    };
}

for (const id of ['exterior', 'interior', 'objetivo']){
    const elemento = $('#' + id);

    elemento.addEventListener(
        'click',
        registrar(id + ' Captura'),
        { capture: true }
    );

    elemento.addEventListener(
        'click',
        registrar(id + ' Burbujeo')

    );

}

$('#limpiar-log').addEventListener('click', () => {
    $('#registro').replaceChildren();
});

$('#activar').addEventListener('click', () => {

    // Si está activo, sale para no encenderlo dos veces. Si está vacio, continúa (empieza en null)
    if (seguimiento) {
        return;
    }

    // Creas el mando para apagar
    seguimiento = new AbortController();

    document.addEventListener( 'pointermove',
        throttle(event => {
            $('#puntero').textContent = `Puntero: ${event.pointerType}` +
            ` x: ${event.clientX}` +
            ` y: ${event.clientY}`;
        }, 200),
        {
            signal: seguimiento.signal,
            passive: true
        }
    );

    $('#activar').disabled = true;
    $('#desactivar').disabled = false;

});

function desactivarSeguimiento() {

    // Si está vacío (null), no hay nada que apagar, sale
    // Hacer .abort sobre null, da error
    if(!seguimiento){
        return;
    }

    // Aquí se usa el AbortController, el listener de pointermove se elimina solo
    seguimiento.abort();

    // Vaciamos el mando
    seguimiento = null;

    $('#puntero').textContent = 'Seguimiento desactivado';

    $('#activar').disabled = false;
    $('#desactivar').disabled = true;

}

$('#desactivar').addEventListener(
    'click',
    desactivarSeguimiento
);

window.addEventListener( 'resize', throttle(() => {
    $('#pantalla').textContent = 'Ancho de ventana: ' + window.innerWidth + 'px';
}, 800));

const mediaQuery = window.matchMedia('(max-width: 760px)');

renderizar();
