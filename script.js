/* =========================================================
   Rueda Libre - script.js
   1. Productos: se obtienen con fetch desde una API REST (JSON)
   2. Carrito: agregar, editar cantidades, eliminar, total,
      contador y persistencia en localStorage
   3. Formulario de contacto: validación + envío a Formspree
   ========================================================= */

// URL de la API de productos.
// Por defecto se lee el JSON del propio sitio (funciona en GitHub Pages).
// Alternativa como API REST externa con My JSON Server:
// const URL_API = "https://my-json-server.typicode.com/TU_USUARIO/TU_REPO/productos";
const URL_API = "data/productos.json";

const CLAVE_CARRITO = "ruedaLibre.carrito";

const NOMBRES_CATEGORIA = {
  bicicletas: "Bicicleta",
  repuestos: "Repuesto",
  accesorios: "Accesorio",
};

const formatoPesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

let productos = [];
let carrito = leerCarrito();

/* ---------- Referencias al DOM ---------- */
const listaProductos = document.getElementById("lista-productos");
const estadoProductos = document.getElementById("estado-productos");
const botonesFiltro = document.querySelectorAll(".filter");
const contadorCarrito = document.getElementById("contador-carrito");
const itemsCarrito = document.getElementById("items-carrito");
const carritoVacio = document.getElementById("carrito-vacio");
const pieCarrito = document.getElementById("pie-carrito");
const totalCarrito = document.getElementById("total-carrito");
const resumenCompra = document.getElementById("resumen-compra");

/* =========================================================
   1. PRODUCTOS (Fetch API)
   ========================================================= */
async function cargarProductos() {
  try {
    const respuesta = await fetch(URL_API);
    if (!respuesta.ok) {
      throw new Error(`La API respondió con el estado ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    // Acepta tanto { productos: [...] } como un array directo
    productos = Array.isArray(datos) ? datos : datos.productos;
    estadoProductos.textContent = "";
    renderizarProductos(productos);
  } catch (error) {
    console.error(error);
    estadoProductos.classList.add("error");
    estadoProductos.textContent =
      "No se pudieron cargar los productos. Revisá tu conexión y recargá la página.";
  }
}

function renderizarProductos(lista) {
  listaProductos.innerHTML = "";

  if (lista.length === 0) {
    estadoProductos.textContent = "No hay productos en esta categoría.";
    return;
  }
  estadoProductos.textContent = "";

  lista.forEach((producto) => {
    const card = document.createElement("article");
    card.className = "product-card";
    if (producto.categoria !== "bicicletas") card.classList.add("is-small");

    card.innerHTML = `
      <div class="product-media">
        <img src="${producto.imagen}" alt="${producto.titulo}" width="400" height="300" loading="lazy">
      </div>
      <div class="product-body">
        <p class="product-category">${NOMBRES_CATEGORIA[producto.categoria] ?? producto.categoria}</p>
        <h3>${producto.titulo}</h3>
        <p class="product-detail">${producto.detalle}</p>
        <div class="product-foot">
          <p class="price">${formatoPesos.format(producto.precio)}</p>
          <button type="button" class="add-button" data-id="${producto.id}"
            aria-label="Agregar ${producto.titulo} al carrito">Agregar</button>
        </div>
      </div>`;
    listaProductos.appendChild(card);
  });
}

// Filtros por categoría
botonesFiltro.forEach((boton) => {
  boton.addEventListener("click", () => {
    botonesFiltro.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-pressed", "false");
    });
    boton.classList.add("is-active");
    boton.setAttribute("aria-pressed", "true");

    const categoria = boton.dataset.categoria;
    const filtrados =
      categoria === "todos" ? productos : productos.filter((p) => p.categoria === categoria);
    renderizarProductos(filtrados);
  });
});

// Delegación de eventos: un solo listener para todos los botones "Agregar"
listaProductos.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".add-button");
  if (!boton) return;
  agregarAlCarrito(Number(boton.dataset.id));
});

/* =========================================================
   2. CARRITO (localStorage)
   ========================================================= */
function leerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
  } catch {
    return [];
  }
}

function guardarCarrito() {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function agregarAlCarrito(id) {
  const producto = productos.find((p) => p.id === id);
  if (!producto) return;

  const item = carrito.find((i) => i.id === id);
  if (item) {
    item.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      titulo: producto.titulo,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad: 1,
    });
  }
  actualizarCarrito();
  mostrarAviso(`Agregaste ${producto.titulo} al carrito.`);
}

function cambiarCantidad(id, nuevaCantidad) {
  const item = carrito.find((i) => i.id === id);
  if (!item) return;

  const cantidad = Math.floor(Number(nuevaCantidad));
  if (!Number.isFinite(cantidad) || cantidad < 1) {
    eliminarDelCarrito(id);
    return;
  }
  item.cantidad = Math.min(cantidad, 99);
  actualizarCarrito();
}

function eliminarDelCarrito(id) {
  const item = carrito.find((i) => i.id === id);
  carrito = carrito.filter((i) => i.id !== id);
  actualizarCarrito();
  if (item) mostrarAviso(`Quitaste ${item.titulo} del carrito.`);
  document.getElementById("titulo-carrito").focus();
}

function vaciarCarrito() {
  carrito = [];
  actualizarCarrito();
}

function calcularTotal() {
  return carrito.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

function contarUnidades() {
  return carrito.reduce((total, item) => total + item.cantidad, 0);
}

// Actualiza localStorage, contador, lista y total en un solo lugar
function actualizarCarrito() {
  guardarCarrito();

  const unidades = contarUnidades();
  contadorCarrito.textContent = unidades;
  contadorCarrito.classList.remove("bump");
  void contadorCarrito.offsetWidth; // reinicia la animación
  contadorCarrito.classList.add("bump");

  renderizarCarrito();
}

function renderizarCarrito() {
  itemsCarrito.innerHTML = "";
  const vacio = carrito.length === 0;
  carritoVacio.hidden = !vacio;
  pieCarrito.hidden = vacio;

  carrito.forEach((item) => {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <img src="${item.imagen}" alt="" width="64" height="48">
      <div>
        <p class="cart-item-title">${item.titulo}</p>
        <p class="cart-item-unit">${formatoPesos.format(item.precio)} c/u</p>
      </div>
      <p class="cart-item-subtotal">${formatoPesos.format(item.precio * item.cantidad)}</p>
      <div class="qty">
        <button type="button" data-accion="restar" data-id="${item.id}" aria-label="Restar una unidad de ${item.titulo}">−</button>
        <input type="number" min="1" max="99" value="${item.cantidad}" data-id="${item.id}"
          aria-label="Cantidad de ${item.titulo}">
        <button type="button" data-accion="sumar" data-id="${item.id}" aria-label="Sumar una unidad de ${item.titulo}">+</button>
      </div>
      <button type="button" class="remove-button" data-accion="eliminar" data-id="${item.id}"
        aria-label="Eliminar ${item.titulo} del carrito">Eliminar</button>`;
    itemsCarrito.appendChild(li);
  });

  totalCarrito.textContent = formatoPesos.format(calcularTotal());
}

// Botones +, − y Eliminar
itemsCarrito.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const id = Number(boton.dataset.id);
  const item = carrito.find((i) => i.id === id);
  if (!item) return;

  if (boton.dataset.accion === "sumar") cambiarCantidad(id, item.cantidad + 1);
  if (boton.dataset.accion === "restar") cambiarCantidad(id, item.cantidad - 1);
  if (boton.dataset.accion === "eliminar") eliminarDelCarrito(id);

  // Mantiene el foco en el mismo botón después de volver a dibujar la lista
  const mismoBoton = itemsCarrito.querySelector(
    `button[data-accion="${boton.dataset.accion}"][data-id="${id}"]`
  );
  if (mismoBoton) mismoBoton.focus();
});

// Cantidad escrita a mano
itemsCarrito.addEventListener("change", (evento) => {
  if (evento.target.matches("input[type='number']")) {
    cambiarCantidad(Number(evento.target.dataset.id), evento.target.value);
  }
});

document.getElementById("btn-vaciar").addEventListener("click", () => {
  vaciarCarrito();
  mostrarAviso("Vaciaste el carrito.");
});

/* ---------- Simulación de compra ---------- */
const modalCompra = new bootstrap.Modal(document.getElementById("modal-compra"));
const panelCarrito = bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("carrito"));

document.getElementById("btn-finalizar").addEventListener("click", () => {
  if (carrito.length === 0) return;

  const filas = carrito
    .map(
      (item) =>
        `<li><span>${item.cantidad} × ${item.titulo}</span><span>${formatoPesos.format(
          item.precio * item.cantidad
        )}</span></li>`
    )
    .join("");

  resumenCompra.innerHTML = `
    <ul class="summary-list">${filas}</ul>
    <p class="cart-total"><span>Total a pagar</span> <strong>${formatoPesos.format(calcularTotal())}</strong></p>
    <p class="mb-0">Te vamos a esperar en el local para retirar tu pedido.</p>`;

  panelCarrito.hide();
  modalCompra.show();
});

document.getElementById("btn-confirmar").addEventListener("click", () => {
  const total = formatoPesos.format(calcularTotal());
  vaciarCarrito();
  modalCompra.hide();
  mostrarAviso(`Compra confirmada por ${total}. ¡Gracias!`);
});

/* ---------- Avisos al usuario (toast) ---------- */
const aviso = bootstrap.Toast.getOrCreateInstance(document.getElementById("aviso"));
function mostrarAviso(texto) {
  document.getElementById("aviso-texto").textContent = texto;
  aviso.show();
}

/* =========================================================
   3. FORMULARIO DE CONTACTO (validación + Formspree)
   ========================================================= */
const formulario = document.getElementById("form-contacto");
const estadoForm = document.getElementById("estado-form");
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function marcarError(campo, mensaje) {
  const contenedor = campo.closest(".field");
  const error = document.getElementById(`error-${campo.id}`);
  error.textContent = mensaje;
  contenedor.classList.toggle("has-error", Boolean(mensaje));
  campo.setAttribute("aria-invalid", mensaje ? "true" : "false");
}

function validarCampo(campo) {
  const valor = campo.value.trim();

  if (valor === "") {
    marcarError(campo, "Este campo es obligatorio.");
    return false;
  }
  if (campo.id === "nombre" && valor.length < 2) {
    marcarError(campo, "Escribí al menos 2 letras.");
    return false;
  }
  if (campo.id === "email" && !REGEX_EMAIL.test(valor)) {
    marcarError(campo, "Escribí un correo válido, por ejemplo nombre@mail.com.");
    return false;
  }
  if (campo.id === "mensaje" && valor.length < 10) {
    marcarError(campo, "El mensaje tiene que tener al menos 10 caracteres.");
    return false;
  }
  marcarError(campo, "");
  return true;
}

const camposFormulario = formulario.querySelectorAll("input:not([type='hidden']), textarea");

// Valida al salir de cada campo
camposFormulario.forEach((campo) => {
  campo.addEventListener("blur", () => validarCampo(campo));
});

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  estadoForm.className = "form-status";
  estadoForm.textContent = "";

  const resultados = [...camposFormulario].map(validarCampo);
  if (resultados.includes(false)) {
    const primerError = formulario.querySelector("[aria-invalid='true']");
    primerError.focus();
    estadoForm.classList.add("error");
    estadoForm.textContent = "Revisá los campos marcados en rojo.";
    return;
  }

  if (formulario.action.includes("TU_ID_FORMSPREE")) {
    estadoForm.classList.add("error");
    estadoForm.textContent =
      "Falta configurar Formspree: reemplazá TU_ID_FORMSPREE en index.html por el ID de tu formulario.";
    return;
  }

  const boton = formulario.querySelector("button[type='submit']");
  boton.disabled = true;
  boton.textContent = "Enviando…";

  try {
    const respuesta = await fetch(formulario.action, {
      method: "POST",
      body: new FormData(formulario),
      headers: { Accept: "application/json" },
    });
    if (!respuesta.ok) throw new Error(`Formspree respondió ${respuesta.status}`);

    formulario.reset();
    estadoForm.classList.add("ok");
    estadoForm.textContent = "Mensaje enviado. Te respondemos dentro de las 24 horas hábiles.";
  } catch (error) {
    console.error(error);
    estadoForm.classList.add("error");
    estadoForm.textContent =
      "No se pudo enviar el mensaje. Probá de nuevo o llamanos al 11 4000-2240.";
  } finally {
    boton.disabled = false;
    boton.textContent = "Enviar mensaje";
  }
});

// Botones "Anotarme" de eventos: completan el mensaje del formulario
document.querySelectorAll(".event-link").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    const mensaje = document.getElementById("mensaje");
    mensaje.value = `Hola, quiero anotarme en: ${enlace.dataset.evento}.`;
    marcarError(mensaje, "");
    setTimeout(() => document.getElementById("nombre").focus({ preventScroll: true }), 400);
  });
});

/* ---------- Inicio ---------- */
// Cierra el menú móvil al elegir una opción
document.querySelectorAll(".nav-list a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    const menu = document.getElementById("menu");
    if (menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  });
});

contadorCarrito.textContent = contarUnidades();
renderizarCarrito();
cargarProductos();
