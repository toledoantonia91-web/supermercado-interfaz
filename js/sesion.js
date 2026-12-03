const MENU = [
    { texto: "Home", href: "index.html", roles: ["admin", "user"], publico: true },
    { texto: "Pedidos", href: "pedidos.html", roles: ["user"] },
    { texto: "Pedidos Ingresados", href: "pedidos-ingresados.html", roles: ["user"] },
    { texto: "Productos", href: "productos.html", roles: ["admin"] },
    { texto: "Procesamiento de Pedido", href: "procesamiento.html", roles: ["admin"] }
];

function obtenerSesion() {
    return JSON.parse(sessionStorage.getItem("sesion"));
}

function cerrarSesion() {
    sessionStorage.removeItem("sesion");
    window.location.href = "index.html";
}

function dibujarMenu() {
    const sesion = obtenerSesion();
    const lista = document.getElementById("menu");

    MENU.forEach(function (item) {
        const visible = sesion ? item.roles.includes(sesion.rol) : item.publico;
        if (visible) {
            const li = document.createElement("li");
            const enlace = document.createElement("a");
            enlace.href = item.href;
            enlace.textContent = item.texto;
            li.appendChild(enlace);
            lista.appendChild(li);
        }
    });

    const botonLogout = document.getElementById("btn-logout");
    if (sesion) {
        botonLogout.hidden = false;
        botonLogout.addEventListener("click", cerrarSesion);
    }
}

function protegerVista() {
    const rolRequerido = document.body.dataset.rol;
    if (!rolRequerido) return;

    const sesion = obtenerSesion();
    if (!sesion || sesion.rol !== rolRequerido) {
        window.location.replace("index.html");
    }
}

protegerVista();
dibujarMenu();