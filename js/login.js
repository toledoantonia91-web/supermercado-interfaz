const usuarios = [
    { usuario: "admin", clave: "admin123", rol: "admin", nombre: "Administrador" },
    { usuario: "user", clave: "user123", rol: "user", nombre: "Usuario" }
];

const formulario = document.getElementById("form-login");
const mensaje = document.getElementById("mensaje");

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

    if (encontrado.clave !== claveIngresada) {
        mensaje.textContent = "Contraseña incorrecta.";
        return;
    }

    mensaje.textContent = "Bienvenido " + encontrado.nombre;
});