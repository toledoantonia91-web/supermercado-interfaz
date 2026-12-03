const usuarios = [
    { usuario: "admin", clave: "admin123", rol: "admin", nombre: "Administrador" },
    { usuario: "user", clave: "user123", rol: "user", nombre: "Usuario" }
];

const MAX_INTENTOS = 3;
let intentos = {};

const formulario = document.getElementById("form-login");
const mensaje = document.getElementById("mensaje");
const modal = document.getElementById("modal-bloqueo");
const botonCerrar = document.getElementById("cerrar-modal");

function obtenerBloqueados() {
    return JSON.parse(localStorage.getItem("bloqueados")) || [];
}

function bloquear(nombreUsuario) {
    const bloqueados = obtenerBloqueados();
    bloqueados.push(nombreUsuario);
    localStorage.setItem("bloqueados", JSON.stringify(bloqueados));
}

botonCerrar.addEventListener("click", function () {
    modal.close();
});

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const usuarioIngresado = document.getElementById("usuario").value.trim();
    const claveIngresada = document.getElementById("contrasena").value;

    const encontrado = usuarios.find(function (u) {
        return u.usuario === usuarioIngresado;
    });

    if (!encontrado) {
        mensaje.textContent = "El usuario no existe en la base de datos del sistema.";
        return;
    }

    if (obtenerBloqueados().includes(encontrado.usuario)) {
        modal.showModal();
        return;
    }

    if (encontrado.clave !== claveIngresada) {
        intentos[encontrado.usuario] = (intentos[encontrado.usuario] || 0) + 1;

        if (intentos[encontrado.usuario] >= MAX_INTENTOS) {
            bloquear(encontrado.usuario);
            mensaje.textContent = "";
            modal.showModal();
        } else {
            const restantes = MAX_INTENTOS - intentos[encontrado.usuario];
            mensaje.textContent = "Contraseña incorrecta. Te quedan " + restantes + " intento(s).";
        }
        return;
    }

    intentos[encontrado.usuario] = 0;
    sessionStorage.setItem("sesion", JSON.stringify({
        usuario: encontrado.usuario,
        rol: encontrado.rol,
        nombre: encontrado.nombre
    }));
    window.location.reload();
});

const sesion = obtenerSesion();
if (sesion) {
    document.getElementById("vista-login").hidden = true;
    document.getElementById("vista-dashboard").hidden = false;
    document.getElementById("bienvenida").textContent = "Bienvenido " + sesion.nombre;
}
