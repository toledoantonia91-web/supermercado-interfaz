const cuerpo = document.getElementById("cuerpo-pedidos");
const mensajeLista = document.getElementById("mensaje-lista");
const modalEliminar = document.getElementById("modal-eliminar");

function crearCelda(texto) {
    const celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
}

function dibujarTabla() {
    cuerpo.innerHTML = "";
    const pedidos = obtenerPedidos();

    if (pedidos.length === 0) {
        const fila = document.createElement("tr");
        const celda = crearCelda("No hay pedidos ingresados todavía.");
        celda.colSpan = 6;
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

document.getElementById("btn-editar").addEventListener("click", function () {
    if (numeroSeleccionado() === null) {
        mensajeLista.textContent = "Selecciona un pedido de la tabla antes de editar.";
        return;
    }
    sessionStorage.setItem("pedidoEditar", numeroSeleccionado());
    window.location.href = "pedidos.html";
});

document.getElementById("btn-eliminar").addEventListener("click", function () {
    if (numeroSeleccionado() === null) {
        mensajeLista.textContent = "Selecciona un pedido de la tabla antes de eliminar.";
        return;
    }
    modalEliminar.showModal();
});

document.getElementById("cancelar-eliminar").addEventListener("click", function () {
    modalEliminar.close();
});

document.getElementById("confirmar-eliminar").addEventListener("click", function () {
    const numero = numeroSeleccionado();
    guardarPedidos(obtenerPedidos().filter(function (p) { return p.numero !== numero; }));
    modalEliminar.close();
    dibujarTabla();
    mensajeLista.textContent = "Pedido eliminado.";
});

dibujarTabla();