const cuerpo = document.getElementById("cuerpo-productos");
const mensajeLista = document.getElementById("mensaje-lista");
const modalEliminar = document.getElementById("modal-eliminar");

function crearCelda(texto) {
    const celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
}

function dibujarTabla() {
    cuerpo.innerHTML = "";
    const productos = obtenerProductos();

    if (productos.length === 0) {
        const fila = document.createElement("tr");
        const celda = crearCelda("No hay productos registrados.");
        celda.colSpan = 6;
        fila.appendChild(celda);
        cuerpo.appendChild(fila);
        return;
    }

    productos.forEach(function (producto) {
        const fila = document.createElement("tr");

        const celdaCheck = document.createElement("td");
        const check = document.createElement("input");
        check.type = "checkbox";
        check.dataset.id = producto.id;
        check.addEventListener("change", alCambiarSeleccion);
        celdaCheck.appendChild(check);

        fila.appendChild(celdaCheck);
        fila.appendChild(crearCelda(producto.id));
        fila.appendChild(crearCelda(producto.nombre));
        fila.appendChild(crearCelda(producto.cantidad));
        fila.appendChild(crearCelda(formatoCLP(producto.valor)));
        fila.appendChild(crearCelda(estadoReal(producto)));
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

function idSeleccionado() {
    const marcado = cuerpo.querySelector("input[type=checkbox]:checked");
    return marcado ? Number(marcado.dataset.id) : null;
}

document.getElementById("btn-ingresar").addEventListener("click", function () {
    sessionStorage.removeItem("productoEditar");
    window.location.href = "producto-formulario.html";
});

document.getElementById("btn-editar").addEventListener("click", function () {
    if (idSeleccionado() === null) {
        mensajeLista.textContent = "Selecciona un producto de la tabla antes de editar.";
        return;
    }
    sessionStorage.setItem("productoEditar", idSeleccionado());
    window.location.href = "producto-formulario.html";
});

document.getElementById("btn-eliminar").addEventListener("click", function () {
    if (idSeleccionado() === null) {
        mensajeLista.textContent = "Selecciona un producto de la tabla antes de eliminar.";
        return;
    }
    modalEliminar.showModal();
});

document.getElementById("cancelar-eliminar").addEventListener("click", function () {
    modalEliminar.close();
});

document.getElementById("confirmar-eliminar").addEventListener("click", function () {
    const id = idSeleccionado();
    guardarProductos(obtenerProductos().filter(function (p) { return p.id !== id; }));
    modalEliminar.close();
    dibujarTabla();
    mensajeLista.textContent = "Producto eliminado.";
});

dibujarTabla();
