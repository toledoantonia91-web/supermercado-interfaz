const paso1 = document.getElementById("paso-1");
const paso2 = document.getElementById("paso-2");
const cuerpo = document.getElementById("cuerpo-pedidos");
const mensajeLista = document.getElementById("mensaje-lista");
const selectorVB = document.getElementById("vb");
const selectorEnviar = document.getElementById("enviar");
const botonAceptar = document.getElementById("btn-aceptar");
const modalExito = document.getElementById("modal-exito");

let numeroActual = null;

function crearCelda(texto) {
    const celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
}

/* ---------- PASO 1: listado ---------- */

function textoEstado(pedido) {
    if (!pedido.procesamiento) return "Sin procesar";
    return "V.B. " + pedido.procesamiento.vb + " / " + pedido.procesamiento.enviar;
}

function dibujarListado() {
    cuerpo.innerHTML = "";
    const pedidos = obtenerPedidos();

    if (pedidos.length === 0) {
        const fila = document.createElement("tr");
        const celda = crearCelda("No hay pedidos ingresados para procesar.");
        celda.colSpan = 7;
        fila.appendChild(celda);
        cuerpo.appendChild(fila);
        return;
    }

    pedidos.forEach(function (pedido) {
        const fila = document.createElement("tr");

        const celdaCheck = document.createElement("td");
        const check = document.createElement("input");
        check.type = "checkbox";
        check.dataset.numero = pedido.numero;
        check.addEventListener("change", alCambiarSeleccion);
        celdaCheck.appendChild(check);

        fila.appendChild(celdaCheck);
        fila.appendChild(crearCelda(pedido.numero));
        fila.appendChild(crearCelda(pedido.nombre));
        fila.appendChild(crearCelda(pedido.correo));
        fila.appendChild(crearCelda(pedido.telefono));
        fila.appendChild(crearCelda(formatoCLP(pedido.total)));
        fila.appendChild(crearCelda(textoEstado(pedido)));
        cuerpo.appendChild(fila);
    });
}

// Solo se puede seleccionar una fila: al marcar una, las demás se bloquean
function alCambiarSeleccion() {
    const hayMarcado = cuerpo.querySelector("input[type=checkbox]:checked") !== null;
    cuerpo.querySelectorAll("input[type=checkbox]").forEach(function (check) {
        check.disabled = hayMarcado && !check.checked;
    });
    mensajeLista.textContent = "";
}

function numeroSeleccionado() {
    const marcado = cuerpo.querySelector("input[type=checkbox]:checked");
    return marcado ? Number(marcado.dataset.numero) : null;
}

document.getElementById("btn-procesar").addEventListener("click", function () {
    const numero = numeroSeleccionado();
    if (numero === null) {
        mensajeLista.textContent = "Selecciona un pedido de la lista antes de procesar.";
        return;
    }
    mostrarPaso2(numero);
});

/* ---------- PASO 2: visto bueno ---------- */

function mostrarPaso2(numero) {
    const pedido = obtenerPedidos().find(function (p) { return p.numero === numero; });
    if (!pedido) return;

    numeroActual = numero;
    document.getElementById("titulo-paso-2").textContent = "Paso 2: visto bueno del pedido N° " + numero;
    document.getElementById("v-nombre").value = pedido.nombre;
    document.getElementById("v-run").value = pedido.run;
    document.getElementById("v-telefono").value = pedido.telefono;
    document.getElementById("v-correo").value = pedido.correo;
    document.getElementById("v-direccion").value = pedido.direccion;
    document.getElementById("v-total").value = formatoCLP(pedido.total);

    const cuerpoDetalle = document.getElementById("cuerpo-detalle");
    cuerpoDetalle.innerHTML = "";
    pedido.detalle.forEach(function (linea) {
        const fila = document.createElement("tr");
        fila.appendChild(crearCelda(linea.cantidad));
        fila.appendChild(crearCelda(linea.producto));
        fila.appendChild(crearCelda(formatoCLP(linea.valorUnitario)));
        fila.appendChild(crearCelda(formatoCLP(linea.valorVenta)));
        cuerpoDetalle.appendChild(fila);
    });

    selectorVB.value = "";
    selectorEnviar.value = "";
    selectorEnviar.disabled = true;
    botonAceptar.disabled = true;

    paso1.hidden = true;
    paso2.hidden = false;
}

function volverAlPaso1() {
    numeroActual = null;
    paso2.hidden = true;
    paso1.hidden = false;
    dibujarListado();
}

// El selector Enviar se habilita solo después de elegir V.B.
selectorVB.addEventListener("change", function () {
    const hayVB = selectorVB.value !== "";
    selectorEnviar.disabled = !hayVB;
    if (!hayVB) selectorEnviar.value = "";
    actualizarAceptar();
});

selectorEnviar.addEventListener("change", actualizarAceptar);

// Aceptar queda restringido hasta completar los dos selectores
function actualizarAceptar() {
    botonAceptar.disabled = selectorVB.value === "" || selectorEnviar.value === "";
}

document.getElementById("btn-volver").addEventListener("click", volverAlPaso1);

botonAceptar.addEventListener("click", function () {
    const pedidos = obtenerPedidos();
    const pedido = pedidos.find(function (p) { return p.numero === numeroActual; });
    if (!pedido) return;

    pedido.procesamiento = { vb: selectorVB.value, enviar: selectorEnviar.value };
    guardarPedidos(pedidos);

    document.getElementById("texto-exito").textContent =
        "El pedido N° " + numeroActual + " quedó con V.B. " + selectorVB.value +
        " y se envía a " + selectorEnviar.value + ".";
    modalExito.showModal();
});

document.getElementById("cerrar-exito").addEventListener("click", function () {
    modalExito.close();
});

modalExito.addEventListener("close", volverAlPaso1);

dibujarListado();