/* ==========================================================
   Calculadora modernizada
   Nuevas funcionalidades:
   1) Validación de la expresión y de la división por cero.
   2) Historial de operaciones guardado en localStorage.
   ========================================================== */

// ----- Referencias al DOM -----
const display = document.getElementById("display");
const mensaje = document.getElementById("mensaje");
const teclado = document.getElementById("keys");
const listaHistorial = document.getElementById("lista-historial");
const botonBorrarHistorial = document.getElementById("borrar-historial");

// ----- Constantes y estado -----
const CLAVE_HISTORIAL = "calculadora_historial";
const MAX_HISTORIAL = 20;               // máximo de operaciones guardadas
let historial = cargarHistorial();      // arreglo de textos, el más reciente primero

// ----- Funciones básicas (las del proyecto original, ahora con mensajes) -----
function mostrarMensaje(texto){
    mensaje.textContent = texto;
}

function agregarAlDisplay(valor){
    mostrarMensaje("");
    display.value += valor;
}

function limpiar(){
    mostrarMensaje("");
    display.value = "";
}

function borrarUltimo(){
    mostrarMensaje("");
    display.value = display.value.slice(0, -1);
}

// ----- NUEVO: cálculo con validación -----
function calcular(){
    const expresion = display.value.trim();
    if (expresion === "") return;

    // 1) Solo se permiten números y operadores básicos (evita ejecutar código ajeno con eval)
    if (!/^[0-9+\-*/%. ]+$/.test(expresion)) {
        mostrarMensaje("La expresión contiene caracteres no permitidos.");
        return;
    }

    // 2) Operadores repetidos como // o ** no son válidos ("//" sería un comentario en JS)
    if (/[*/%]{2,}/.test(expresion)) {
        mostrarMensaje("Expresión inválida: operadores repetidos.");
        return;
    }

    // 3) Quitar ceros a la izquierda (en JS "010" se interpreta como octal y daría 8)
    const limpia = expresion.replace(/(?<![\d.])0+(?=\d)/g, "");

    let resultado;
    try {
        resultado = eval(limpia);
    } catch (error) {
        mostrarMensaje("Expresión incompleta o inválida.");
        return;
    }

    // 4) División por cero: da Infinity o NaN, no un número
    if (!Number.isFinite(resultado)) {
        mostrarMensaje("No se puede dividir entre cero.");
        return;
    }

    // 5) Evitar resultados como 0.30000000000000004
    resultado = parseFloat(resultado.toFixed(10));

    display.value = String(resultado);
    mostrarMensaje("");
    agregarAlHistorial(expresion + " = " + resultado);
}

// ----- NUEVO: historial con localStorage -----
function cargarHistorial(){
    try {
        const guardado = localStorage.getItem(CLAVE_HISTORIAL);
        const datos = guardado ? JSON.parse(guardado) : [];
        // Si el dato guardado no es un arreglo de textos, se ignora
        return Array.isArray(datos) ? datos.filter(item => typeof item === "string") : [];
    } catch (error) {
        console.warn("No se pudo leer el historial guardado:", error);
        return [];
    }
}

function guardarHistorial(){
    try {
        localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
    } catch (error) {
        console.warn("No se pudo guardar el historial:", error);
    }
}

function agregarAlHistorial(texto){
    historial.unshift(texto);                       // al inicio: el más reciente primero
    historial = historial.slice(0, MAX_HISTORIAL);  // limitar la cantidad
    guardarHistorial();
    mostrarHistorial();
}

function mostrarHistorial(){
    listaHistorial.textContent = "";                // vaciar la lista

    if (historial.length === 0) {
        const vacio = document.createElement("li");
        vacio.className = "vacio";
        vacio.textContent = "Todavía no hay operaciones.";
        listaHistorial.appendChild(vacio);
    } else {
        historial.forEach(function(operacion){
            const item = document.createElement("li");
            item.textContent = operacion;           // textContent: no interpreta HTML
            listaHistorial.appendChild(item);
        });
    }

    botonBorrarHistorial.disabled = historial.length === 0;
}

function borrarHistorial(){
    // Confirmación antes de eliminar
    if (!confirm("¿Seguro que quieres borrar todo el historial?")) return;
    historial = [];
    guardarHistorial();
    mostrarHistorial();
}

// ----- Eventos (reemplazan los onclick="" que estaban escritos en el HTML) -----
teclado.addEventListener("click", function(evento){
    const boton = evento.target.closest("button");
    if (!boton) return;

    if (boton.dataset.valor !== undefined) {
        agregarAlDisplay(boton.dataset.valor);
    } else if (boton.dataset.accion === "limpiar") {
        limpiar();
    } else if (boton.dataset.accion === "borrar") {
        borrarUltimo();
    } else if (boton.dataset.accion === "calcular") {
        calcular();
    }
});

botonBorrarHistorial.addEventListener("click", borrarHistorial);

// ----- Inicio: mostrar el historial guardado en visitas anteriores -----
mostrarHistorial();
