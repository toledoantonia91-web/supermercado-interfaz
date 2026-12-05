const formulario = document.getElementById("form-producto");
const titulo = document.getElementById("titulo-formulario");
const campoId = document.getElementById("pid");
const campoNombre = document.getElementById("nombre");
const campoCantidad = document.getElementById("cantidad");
const campoValor = document.getElementById("valor");
const campoEstado = document.getElementById("estado");
const opcionDeshabilitado = document.getElementById("opcion-deshabilitado");
const notaValor = document.getElementById("nota-valor");
const notaEstado = document.getElementById("nota-estado");

const modalError = document.getElementById("modal-error");
const modalBorrar = document.getElementById("modal-borrar");
const modalVolver = document.getElementById("modal-volver");
const modalExito = document.getElementById("modal-exito");

/* ---------- ¿Ingresar o editar? ---------- */

const idEditar = Number(sessionStorage.getItem("productoEditar")) || null;
const original = idEditar
    ? obtenerProductos().find(function (p) { return p.id === idEditar; }) || null
    : null;

const enUso = original ? productoEnUso(original.id) : false;

// El valor solo se modifica si el producto no está deshabilitado ni se usa en pedidos (RIU 6)
const valorBloqueado = original !== null &&
    (enUso || estadoReal(original) === "Deshabilitado");

/* ---------- Reglas de negocio ---------- */

function aplicarReglas() {
    const esCero = campoCantidad.value !== "" && Number(campoCantidad.value) === 0;

    // Un producto en uso no se puede deshabilitar a mano
    opcionDeshabilitado.disabled = enUso;

    if (esCero) {
        campoEstado.value = "Deshabilitado";
        campoEstado.disabled = true;
        notaEstado.textContent = "Con cantidad 0 el producto queda deshabilitado automáticamente.";
    } else {
        campoEstado.disabled = false;
        notaEstado.textContent = enUso
            ? "Este producto se usa en pedidos: no se puede deshabilitar."
            : "";
    }

    campoValor.disabled = valorBloqueado;
    if (valorBloqueado) {
        notaValor.textContent = enUso
            ? "El valor no se puede modificar porque el producto se usa en pedidos."
            : "El valor no se puede modificar mientras el producto está deshabilitado.";
    } else {
        notaValor.textContent = "";
    }
}

campoCantidad.addEventListener("input", aplicarReglas);

function limpiarErrores() {
    document.querySelectorAll(".campo-error").forEach(function (campo) {
        campo.classList.remove("campo-error");
    });
}

function cargarFormulario() {
    titulo.textContent = original ? "Editar producto" : "Ingresar producto";
    campoId.value = original ? original.id : siguienteIdProducto();
    campoNombre.value = original ? original.nombre : "";
    campoCantidad.value = original ? original.cantidad : "";
    campoValor.value = original ? original.valor : "";
    campoEstado.value = original ? estadoReal(original) : "Habilitado";
    limpiarErrores();
    aplicarReglas();
}

/* ---------- Validación ---------- */

function validarFormulario() {
    let valido = true;

    function marcar(campo, esValido) {
        campo.classList.toggle("campo-error", !esValido);
        if (!esValido) valido = false;
    }

    const nombre = campoNombre.value.trim();
    marcar(campoNombre, nombre !== "" && nombre.length <= 255);
    marcar(campoCantidad, /^\d+$/.test(campoCantidad.value));

    if (!campoValor.disabled) {
        marcar(campoValor, /^\d+$/.test(campoValor.value) && Number(campoValor.value) >= 1);
    }

    return valido;
}

/* ---------- Guardar ---------- */

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (!validarFormulario()) {
        modalError.showModal();
        return;
    }

    const cantidad = Number(campoCantidad.value);
    const producto = {
        id: original ? original.id : siguienteIdProducto(),
        nombre: campoNombre.value.trim(),
        cantidad: cantidad,
        valor: valorBloqueado ? original.valor : Number(campoValor.value),
        estado: cantidad === 0 ? "Deshabilitado" : campoEstado.value
    };

    const lista = obtenerProductos();
    if (original) {
        const indice = lista.findIndex(function (p) { return p.id === original.id; });
        lista[indice] = producto;
    } else {
        lista.push(producto);
    }
    guardarProductos(lista);

    sessionStorage.removeItem("productoEditar");
    modalExito.showModal();
});

modalExito.addEventListener("close", function () {
    window.location.href = "productos.html";
});

document.getElementById("cerrar-exito").addEventListener("click", function () {
    modalExito.close();
});

/* ---------- Otros botones ---------- */

document.getElementById("cerrar-error").addEventListener("click", function () {
    modalError.close();
});

document.getElementById("btn-borrar").addEventListener("click", function () {
    modalBorrar.showModal();
});

document.getElementById("cancelar-borrar").addEventListener("click", function () {
    modalBorrar.close();
});

document.getElementById("confirmar-borrar").addEventListener("click", function () {
    cargarFormulario();
    modalBorrar.close();
});

document.getElementById("btn-volver").addEventListener("click", function () {
    modalVolver.showModal();
});

document.getElementById("cancelar-volver").addEventListener("click", function () {
    modalVolver.close();
});

document.getElementById("confirmar-volver").addEventListener("click", function () {
    sessionStorage.removeItem("productoEditar");
    window.location.href = "productos.html";
});

cargarFormulario();