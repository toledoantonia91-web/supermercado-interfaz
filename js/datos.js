const PRODUCTOS_INICIALES = [
    { id: 1, nombre: "Tallarines", cantidad: 50, valor: 1290, estado: "Habilitado" },
    { id: 2, nombre: "Tallo de apio", cantidad: 30, valor: 990, estado: "Habilitado" },
    { id: 3, nombre: "Tallo de perejil", cantidad: 40, valor: 590, estado: "Habilitado" },
    { id: 4, nombre: "Tallo de brócoli", cantidad: 25, valor: 1490, estado: "Habilitado" },
    { id: 5, nombre: "Arroz grado 1 1 kg", cantidad: 80, valor: 1590, estado: "Habilitado" },
    { id: 6, nombre: "Aceite vegetal 1 L", cantidad: 60, valor: 2790, estado: "Habilitado" },
    { id: 7, nombre: "Leche entera 1 L", cantidad: 100, valor: 1190, estado: "Habilitado" },
    { id: 8, nombre: "Pan de molde", cantidad: 35, valor: 2190, estado: "Habilitado" },
    { id: 9, nombre: "Huevos 12 unidades", cantidad: 45, valor: 3490, estado: "Habilitado" },
    { id: 10, nombre: "Azúcar 1 kg", cantidad: 70, valor: 1390, estado: "Habilitado" },
    { id: 11, nombre: "Tomates 1 kg", cantidad: 20, valor: 1890, estado: "Habilitado" },
    { id: 12, nombre: "Detergente en polvo", cantidad: 0, valor: 4990, estado: "Deshabilitado" }
];

function obtenerProductos() {
    const guardados = JSON.parse(localStorage.getItem("productos"));
    if (guardados) return guardados;
    localStorage.setItem("productos", JSON.stringify(PRODUCTOS_INICIALES));
    return PRODUCTOS_INICIALES;
}

// Solo los productos que se pueden usar en un pedido (RIU 4 y 6)
function productosDisponibles() {
    return obtenerProductos().filter(function (p) {
        return p.estado === "Habilitado" && p.cantidad > 0;
    });
}

function formatoCLP(numero) {
    return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP" }).format(numero);
}

// Pasa a minúsculas y quita tildes, para que "brocoli" encuentre "brócoli"
function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function obtenerPedidos() {
    return JSON.parse(localStorage.getItem("pedidos")) || [];
}

function guardarPedidos(lista) {
    localStorage.setItem("pedidos", JSON.stringify(lista));
}

function siguienteNumeroPedido() {
    const numero = (Number(localStorage.getItem("ultimoPedido")) || 0) + 1;
    localStorage.setItem("ultimoPedido", numero);
    return numero;
}
function guardarProductos(lista) {
    localStorage.setItem("productos", JSON.stringify(lista));
}

// Un producto con cantidad 0 queda deshabilitado automáticamente (RIU 6)
function estadoReal(producto) {
    return producto.cantidad === 0 ? "Deshabilitado" : producto.estado;
}
function siguienteIdProducto() {
    const ids = obtenerProductos().map(function (p) { return p.id; });
    return ids.length ? Math.max.apply(null, ids) + 1 : 1;
}

// Guarda qué productos se han usado alguna vez en un pedido (aunque el pedido se borre)
function registrarUsoProductos(detalle) {
    const usados = JSON.parse(localStorage.getItem("productosUsados")) || [];
    detalle.forEach(function (linea) {
        if (!usados.includes(linea.idProducto)) usados.push(linea.idProducto);
    });
    localStorage.setItem("productosUsados", JSON.stringify(usados));
}

function productoEnUso(id) {
    const usados = JSON.parse(localStorage.getItem("productosUsados")) || [];
    if (usados.includes(id)) return true;
    return obtenerPedidos().some(function (pedido) {
        return pedido.detalle.some(function (linea) { return linea.idProducto === id; });
    });
}