"use strict";
// AULACONNECT 

const form = document.getElementById("inscripcion");

const pasos = document.querySelectorAll(".paso");

const btnSiguiente = document.getElementById("siguiente");
const btnAnterior = document.getElementById("anterior");
const btnEnviar = document.getElementById("enviar");

const resumenErrores = document.getElementById("resumen-errores");
const revision = document.getElementById("revision");
const estado = document.getElementById("estado");
form.elements.edad.checkValidity;

let pasoActual = 1;

// BLOQUE 1 · Acceso al DOM y navegación entre pasos.
function mostrarPaso(numero) {
  
  pasos.forEach(function (paso)  {

    // Hay que pasarlo a Number, ya que está en String
    const numero = Number(paso.dataset.paso);

    // Oculta el paso que no coincida con el pasoActual 
    paso.hidden = numero !== pasoActual;


});

  // Ocultación de botones que no son necesarios
  btnAnterior.hidden = pasoActual === 1;

  btnSiguiente.hidden = pasoActual === 3;

  btnEnviar.hidden = pasoActual !== 3;


  for (let numero = 1; numero <= 3; numero++ ){
    const indicador = document.getElementById(`indicador-${numero}`);

    // aria-current="step" te enseña el indicador que se enseña
    // Si coincide, le añades el atributo, sino se lo quitas
    if (numero === pasoActual){
      indicador.setAttribute("aria-current", "step");
    } else {
      indicador.removeAttribute("aria-current");
    }
  }



}

// BLOQUE 2 · Validación de campos.
function mensajeDe(campo) {
  
  const validez = campo.validity;

  if (validez.valid){
    return "";
  }

  if (validez.valueMissing){
    return "Este campo es obligatorio"
  }

  if (validez.typeMismatch){
    return "El formato no es válido"
  }

  if (validez.tooShort){
    return `Introduce al menos ${campo.minLength} caracteres`;
  }

  if (validez.tooLong){
    return `No superes ${campo.maxLength} caracteres`;
  }

  if (validez.patterMismatch){
    return "Formato incorrecto";
  }

  return campo.validationMessage;


  
}
function pintarError(campo) {
  
  const mensaje = mensajeDe(campo);

  const elemError = document.getElementById(`${campo.name}-error`);

  if (elemError){
    elemError.textContent = mensaje;
  }

  if (mensaje !== ""){
    campo.setAttribute("aria-invalid", "true");
  } else {
    campo.setAttribute("aria-invalid", "false");
  }

  return mensaje === "";


}
function validarPaso(numero) {
  // TODO 5: recorrer los controles del paso, comprobarlos todos y enfocar el primero inválido.
  return true;
}

// BLOQUE 3 · Eventos: blur, input, change, submit.
// TODO 6: registrar listeners y utilizar preventDefault() al enviar.

// BLOQUE 4 · Expresiones regulares y coherencia.
// TODO 7: validar teléfono, CP y coincidencia de contraseñas.

// BLOQUE 5 · Campos dependientes, radio, checkbox y archivos.
// TODO 8: poblar municipios al cambiar provincia y comprobar el archivo.

// BLOQUE 6 · FormData y simulación de envío asíncrono.
async function enviarSolicitud() {
  // TODO 9: crear FormData, deshabilitar botón, try/catch/finally y mostrar resultado.
}

// BLOQUE 7 · Persistencia y preferencias.
// TODO 10: guardar/restaurar un borrador SIN contraseñas ni archivos.
// TODO 11: crear/borrar una cookie de preferencia de tema.

// BLOQUE 8 · Accesibilidad y pruebas.
// TODO 12: resumen enlazado de errores y gestión de foco.
// Comprobar: campos vacíos, límites, teclado, formatos incorrectos y doble envío.


// Evento del botón "siguiente"
btnSiguiente.addEventListener("click", function () {

  if (pasoActual < 3) {
    pasoActual++;
    mostrarPaso();

  }

});

// Evento del botón "anterior"
btnAnterior.addEventListener("click", function () {

  if (pasoActual > 1) {
    pasoActual--;
    mostrarPaso();

  }

 

});

// Coge todos los elementos input, select y textarea del dom
// form. ya cogió el dom, por eso no hay que coger document.
const controles = form.querySelectorAll("input, select, textarea");

// Recorre cada control y le añade un listener que cuando focuseas un campo, se escribe el log
controles.forEach(function (campo){

  campo.addEventListener("focus", function (){
    console.log("FOCUS: ", campo.name);
  });

  campo.addEventListener("blur", function (){
    console.log("BLUR: ", campo.name);

    pintarError(campo);
  });

  campo.addEventListener("change", function (){
    console.log("CHANGE: ", campo.name);
  });

  campo.addEventListener("input", function(){
    const tieneError = campo.getAttribute("aria-invalid") === "true";

    if (tieneError){
      pintarError(campo);
    }
  })

})

//form.addEventListener("submit", (){

//})