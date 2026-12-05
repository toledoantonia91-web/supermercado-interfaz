# Despensa del Valle - Sistema de Gestión de Pedidos

Evaluación 3 de Interfaces de usuario.
Interfaz construida con HTML5, CSS3 y JavaScript, sin backend.

## Cómo ejecutarlo

1. Descarga o clona el repositorio.
2. Abre index.html en el navegador. No requiere instalar nada.

## Credenciales de prueba

| Perfil | Usuario | Contraseña | Menú |
|--------|---------|------------|------|
| admin  | `admin` | `admin123` | Home, Productos, Procesamiento de Pedido |
| user   | `user`  | `user123`  | Home, Pedidos, Pedidos Ingresados |

Tras 3 contraseñas incorrectas la cuenta se bloquea. Para desbloquearla durante las pruebas,
abre la consola del navegador y ejecuta: `localStorage.removeItem("bloqueados")`

## Estructura del proyecto

- `index.html`: Home, login y bienvenida (RIU 2)
- `pedidos.html`: formulario de pedidos, perfil user (RIU 4)
- `pedidos-ingresados.html`: listado, editar y eliminar, perfil user (RIU 5)
- `productos.html` y `producto-formulario.html`: gestión de productos, perfil admin (RIU 6, 6.1 a 6.3)
- `procesamiento.html`: procesamiento de pedido en 2 pasos, perfil admin (RIU 7)
- `css/styles.css`: estilos de toda la aplicación
- `js/sesion.js`: menú por perfil y protección de vistas (RIU 1, 8, 9, 10)
- `js/login.js`: login y bloqueo de cuenta (RIU 2)
- `js/datos.js`: productos, pedidos y funciones compartidas
- `js/pedidos.js`, `js/pedidos-ingresados.js`, `js/productos.js`,
  `js/producto-formulario.js`, `js/procesamiento.js`: lógica de cada vista
- `assets/`: logo

## Integrantes

- Martín Ramirez (Jefe de Grupo)
- Antonia Toledo
