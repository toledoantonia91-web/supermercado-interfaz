const formulario = document.getElementById("form-pedido");
const modalError = document.getElementById("modal-error");
const modalBorrar = document.getElementById("modal-borrar");
const mensaje = document.getElementById("mensaje-pedido");

const cuerpoDetalle = document.getElementById("cuerpo-detalle");
const contenedorTabla = document.getElementById("contenedor-detalle");
const campoTotal = document.getElementById("total");

const FILAS_INICIALES = 5;
const MAX_CANTIDAD = 100;
let numeroEditando = null;

/* ---------- Validación de los datos del cliente ---------- */

const validadores = {
    nombre: function (v) { return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/.test(v); },
    run: function (v) { return /^\d{1,2}\.\d{3}\.\d{3}-[\dK]$/.test(v); },
    telefono: function (v) { return /^\+\d{8,11}$/.test(v); },
    correo: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
    direccion: function (v) { return v.length > 0; }
};

const campoRun = document.getElementById("run");
campoRun.addEventListener("input", function () {
    campoRun.value = campoRun.value.toUpperCase();
});

function validarCliente() {
    let hayErrores = false;

    Object.keys(validadores).forEach(function (id) {
        const campo = document.getElementById(id);
        const valor = campo.value.trim();
        const valido = valor !== "" && validadores[id](valor);

        campo.classList.toggle("campo-error", !valido);
        if (!valido) hayErrores = true;
    });

    return !hayErrores;
}

/* ---------- Tabla de detalle ---------- */

function obtenerFilas() {
    return Array.from(cuerpoDetalle.querySelectorAll("tr"));
}

function esFilaVacia(fila) {
    return fila.querySelector(".cantidad").value === "" &&
           fila.querySelector(".producto").value.trim() === "";
}

function crearFila() {
    const fila = document.createElement("tr");
    fila.innerHTML =
        '<td><input type="number" class="cantidad" min="1" max="100"></td>' +
        '<td><div class="selector">' +
            '<input type="text" class="producto" placeholder="Escribe 3 letras..." autocomplete="off">' +
            '<ul class="resultados" hidden></ul>' +
        '</div></td>' +
        '<td><input type="text" class="valor-unitario" disabled></td>' +
        '<td><input type="text" class="valor-venta" disabled></td>';

    const inputCantidad = fila.querySelector(".cantidad");
    const inputProducto = fila.querySelector(".producto");
    const lista = fila.querySelector(".resultados");

    inputCantidad.addEventListener("input", function () {
        if (Number(inputCantidad.value) > MAX_CANTIDAD) inputCantidad.value = MAX_CANTIDAD;
        if (Number(inputCantidad.value) < 0) inputCantidad.value = "";
        recalcularFila(fila);
    });

    inputProducto.addEventListener("input", function () {
        // Si cambió el texto, ya no hay un producto elegido
        delete fila.dataset.id;
        delete fila.dataset.valor;
        mostrarResultados(inputProducto, lista, fila);
        recalcularFila(fila);
    });

    return fila;
}

function mostrarResultados(input, lista, fila) {
    lista.innerHTML = "";
    const texto = normalizar(input.value.trim());

    // El buscador responde desde las 3 letras
    if (texto.length < 3) {
        lista.hidden = true;
        return;
    }

    const coincidencias = productosDisponibles().filter(function (p) {
        return normalizar(p.nombre).includes(texto);
    });

    if (coincidencias.length === 0) {
        const vacio = document.createElement("li");
        vacio.textContent = "Sin resultados";
        lista.appendChild(vacio);
    }

    coincidencias.forEach(function (p) {
        const item = document.createElement("li");
        item.textContent = p.nombre;
        item.addEventListener("click", function () {
            input.value = p.nombre;
            fila.dataset.id = p.id;
            fila.dataset.valor = p.valor;
            lista.hidden = true;
            recalcularFila(fila);
        });
        lista.appendChild(item);
    });

    lista.hidden = false;
}

function recalcularFila(fila) {
    const cantidad = Number(fila.querySelector(".cantidad").value);
    const campoUnitario = fila.querySelector(".valor-unitario");
    const campoVenta = fila.querySelector(".valor-venta");

    if (fila.dataset.valor && cantidad >= 1) {
        const valor = Number(fila.dataset.valor);
        campoUnitario.value = formatoCLP(valor);
        campoVenta.value = formatoCLP(cantidad * valor);
        fila.dataset.venta = cantidad * valor;
    } else {
        campoUnitario.value = "";
        campoVenta.value = "";
        delete fila.dataset.venta;
    }

    recalcularTotal();
}

function recalcularTotal() {
    let total = 0;
    obtenerFilas().forEach(function (fila) {
        total += Number(fila.dataset.venta || 0);
    });
    campoTotal.value = formatoCLP(total);
}

function actualizarScroll() {
    contenedorTabla.classList.toggle("con-scroll", obtenerFilas().length > 10);
}

function reiniciarDetalle() {
    cuerpoDetalle.innerHTML = "";
    for (let i = 0; i < FILAS_INICIALES; i++) {
        cuerpoDetalle.appendChild(crearFila());
    }
    recalcularTotal();
    actualizarScroll();
}

document.getElementById("agregar-fila").addEventListener("click", function () {
    cuerpoDetalle.appendChild(crearFila());
    actualizarScroll();
});

document.getElementById("eliminar-fila").addEventListener("click", function () {
    // Solo se pueden quitar filas en blanco, y siempre debe quedar una
    const enBlanco = obtenerFilas().filter(esFilaVacia);
    if (enBlanco.length <= 1) {
        mensaje.textContent = "Debe quedar al menos una fila en blanco. Las filas con productos no se eliminan.";
        return;
    }
    mensaje.textContent = "";
    enBlanco[enBlanco.length - 1].remove();
    actualizarScroll();
});

// Cierra las listas del buscador al hacer clic fuera
document.addEventListener("click", function (evento) {
    if (!evento.target.closest(".selector")) {
        document.querySelectorAll(".resultados").forEach(function (lista) {
            lista.hidden = true;
        });
    }
});

function validarDetalle() {
    let hayCompleta = false;
    let hayErrores = false;

    obtenerFilas().forEach(function (fila) {
        const cantidad = fila.querySelector(".cantidad");
        const producto = fila.querySelector(".producto");
        cantidad.classList.remove("campo-error");
        producto.classList.remove("campo-error");

        if (esFilaVacia(fila)) return;

        const tieneProducto = Boolean(fila.dataset.id);
        const tieneCantidad = Number(cantidad.value) >= 1;

        if (tieneProducto && tieneCantidad) {
            hayCompleta = true;
            return;
        }

        hayErrores = true;
        if (!tieneCantidad) cantidad.classList.add("campo-error");
        if (!tieneProducto) producto.classList.add("campo-error");
    });

    // Si no hay ninguna fila, se marca la primera
    if (!hayCompleta && !hayErrores) {
        const primera = obtenerFilas()[0];
        primera.querySelector(".cantidad").classList.add("campo-error");
        primera.querySelector(".producto").classList.add("campo-error");
    }

    return hayCompleta && !hayErrores;
}
function recolectarDetalle() {
    return obtenerFilas()
        .filter(function (fila) { return fila.dataset.id; })
        .map(function (fila) {
            return {
                idProducto: Number(fila.dataset.id),
                producto: fila.querySelector(".producto").value,
                cantidad: Number(fila.querySelector(".cantidad").value),
                valorUnitario: Number(fila.dataset.valor),
                valorVenta: Number(fila.dataset.venta)
            };
        });
}

function calcularTotal() {
    return recolectarDetalle().reduce(function (suma, linea) {
        return suma + linea.valorVenta;
    }, 0);
}
/* ---------- Envío y botones ---------- */

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    mensaje.textContent = "";

    const clienteOk = validarCliente();
    const detalleOk = validarDetalle();

    if (!clienteOk || !detalleOk) {
        modalError.showModal();
        return;
    }

      const pedido = {
          numero: numeroEditando !== null ? numeroEditando : siguienteNumeroPedido(),
          nombre: document.getElementById("nombre").value.trim(),
          run: document.getElementById("run").value.trim(),
          telefono: document.getElementById("telefono").value.trim(),
          correo: document.getElementById("correo").value.trim(),
          direccion: document.getElementById("direccion").value.trim(),
          detalle: recolectarDetalle(),
          total: calcularTotal()
      };

      const lista = obtenerPedidos();
      const indice = lista.findIndex(function (p) { return p.numero === numeroEditando; });

      if (numeroEditando !== null && indice !== -1) {
          lista[indice] = pedido;
      } else {
          lista.push(pedido);
      }
      guardarPedidos(lista);
          registrarUsoProductos(pedido.detalle);

      const accion = numeroEditando !== null ? "actualizado" : "ingresado";
      numeroEditando = null;

      formulario.reset();
      reiniciarDetalle();
      mensaje.textContent = "Pedido N° " + pedido.numero + " " + accion + " correctamente.";
});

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
    formulario.reset();
    numeroEditando = null;
    document.querySelectorAll(".campo-error").forEach(function (campo) {
        campo.classList.remove("campo-error");
    });
    reiniciarDetalle();
    mensaje.textContent = "";
    modalBorrar.close();
});

function cargarPedidoParaEditar() {
    const numero = Number(sessionStorage.getItem("pedidoEditar"));
    sessionStorage.removeItem("pedidoEditar"); // se usa una sola vez
    if (!numero) return;

    const pedido = obtenerPedidos().find(function (p) { return p.numero === numero; });
    if (!pedido) return;

    numeroEditando = numero;
    document.getElementById("nombre").value = pedido.nombre;
    document.getElementById("run").value = pedido.run;
    document.getElementById("telefono").value = pedido.telefono;
    document.getElementById("correo").value = pedido.correo;
    document.getElementById("direccion").value = pedido.direccion;

    cuerpoDetalle.innerHTML = "";
    pedido.detalle.forEach(function (linea) {
        const fila = crearFila();
        fila.querySelector(".cantidad").value = linea.cantidad;
        fila.querySelector(".producto").value = linea.producto;
        fila.dataset.id = linea.idProducto;
        fila.dataset.valor = linea.valorUnitario;
        cuerpoDetalle.appendChild(fila);
        recalcularFila(fila);
    });

    while (obtenerFilas().length < FILAS_INICIALES) {
        cuerpoDetalle.appendChild(crearFila());
    }
    if (obtenerFilas().filter(esFilaVacia).length === 0) {
        cuerpoDetalle.appendChild(crearFila());
    }

    recalcularTotal();
    actualizarScroll();
    mensaje.textContent = "Editando el pedido N° " + numero + ".";
}

reiniciarDetalle();
cargarPedidoParaEditar();
