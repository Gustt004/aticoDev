// index.js - Vista Usuario Estándar
let carrito = [];
let productosMap = new Map();

// ==============================
// HELPERS API
// ==============================
async function apiGet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error GET ${url}`);
  return res.json();
}

async function apiPost(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(`Error POST ${url}`);
  return res.json();
}

async function apiDelete(url) {
  const res = await fetch(url, { method: "DELETE" });
  if (!res.ok) throw new Error(`Error DELETE ${url}`);
  return res.json();
}

// ==============================
// INICIO
// ==============================
document.addEventListener("DOMContentLoaded", async () => {
  try {
    await verificarSesion();
    await cargarProductos();
    await cargarCarrito();
    setInterval(refrescarDatos, 10000);

    const pagarBtn = document.getElementById("pagar");
    if (pagarBtn) {
      pagarBtn.addEventListener("click", () => {
        if (carrito.length === 0) return alert("El carrito está vacío.");
        alert("Aquí se integrará MercadoPago en el futuro.");
      });
    }
  } catch (err) {
    console.error("Error inicializando página:", err);
  }
});

// ==============================
// SESIÓN
// ==============================
async function verificarSesion() {
  try {
    const data = await apiGet("/check-session");
    if (!data.loggedIn || data.user.rol !== "usuario") {
      window.location.href = "/login.html";
      return;
    }
    const userInfo = document.getElementById("user-info");
    if (userInfo) userInfo.textContent = `Hola, ${data.user.username}`;
  } catch (err) {
    console.error("Error verificando sesión:", err);
  }
}

// ==============================
// PRODUCTOS
// ==============================
async function cargarProductos() {
  try {
    const productos = await apiGet("/productos");
    const contenedor = document.getElementById("productos");
    if (!contenedor) return console.error("No se encontró el contenedor #productos");

    productos
      .filter(p => p.estado === "activo")
      .forEach(p => renderizarProducto(p, contenedor));
  } catch (err) {
    console.error("Error al cargar productos:", err);
  }
}

function renderizarProducto(p, contenedor) {
  const stock = Number(p.stock);
  const imagenSrc = p.imagen?.trim() ? p.imagen : "/images/default.png";

  if (!productosMap.has(p.id)) {
    const article = document.createElement("article");
    article.className = "card producto";
    article.id = `producto-${p.id}`;
    article.innerHTML = `
      <img src="${imagenSrc}" alt="Imagen de ${p.nombre}" class="card-img" onerror="this.src='/images/default.png'"/>
      <div class="card-body">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion}</p>
        <p><strong>Precio:</strong> $${Number(p.precio).toFixed(2)}</p>
        <p><strong>Stock disponible:</strong> <span class="stock">${stock}</span></p>
        <button class="btn-agregar" data-id="${p.id}" ${stock === 0 ? "disabled" : ""}>
          ${stock === 0 ? "Sin stock" : "Agregar al carrito"}
        </button>
      </div>
    `;
    contenedor.appendChild(article);

    article.querySelector(".btn-agregar")
      .addEventListener("click", () => agregarAlCarrito(p.id, 1, stock));
    productosMap.set(p.id, stock);
  } else {
    actualizarStockDOM(p.id, stock);
  }
}

function actualizarStockDOM(productoId, stock) {
  const prevStock = productosMap.get(productoId);
  if (prevStock === stock) return;

  const div = document.getElementById(`producto-${productoId}`);
  if (div) {
    div.querySelector(".stock").textContent = stock;
    const btn = div.querySelector(".btn-agregar");
    btn.disabled = stock === 0;
    btn.textContent = stock === 0 ? "Sin stock" : "Agregar al carrito";
  }
  productosMap.set(productoId, stock);
}

// ==============================
// CARRITO
// ==============================
async function agregarAlCarrito(producto_id, cantidad, stock) {
  try {
    const existing = carrito.find(item => item.producto_id === producto_id);
    if (existing && existing.cantidad + cantidad > stock) {
      alert("No hay suficiente stock disponible");
      return;
    }
    await apiPost("/carrito", { producto_id, cantidad });
    await cargarCarrito();
  } catch (err) {
    console.error("Error al agregar al carrito:", err);
  }
}

async function quitarDelCarrito(producto_id) {
  try {
    await apiDelete(`/carrito/${producto_id}`);
    await cargarCarrito();
  } catch (err) {
    console.error("Error al quitar del carrito:", err);
  }
}

async function cargarCarrito() {
  try {
    const nuevosCarrito = await apiGet("/carrito");
    const lista = document.getElementById("lista-carrito");
    if (!lista) return;

    lista.innerHTML = "";
    let total = 0;

    nuevosCarrito.forEach(item => {
      const li = document.createElement("li");
      li.innerHTML = `
        ${item.nombre} x${item.cantidad} - $${(item.precio * item.cantidad).toFixed(2)}
        <button class="btn-quitar" data-id="${item.producto_id}">❌</button>
      `;
      lista.appendChild(li);

      li.querySelector(".btn-quitar").addEventListener("click", () => quitarDelCarrito(item.producto_id));
      total += item.precio * item.cantidad;
    });

    const totalElem = document.getElementById("total-carrito");
    if (totalElem) totalElem.innerHTML = `<strong>Total:</strong> $${total.toFixed(2)}`;

    carrito = nuevosCarrito;
  } catch (err) {
    console.error("Error al obtener carrito:", err);
  }
}

// ==============================
// REFRESCAR
// ==============================
async function refrescarDatos() {
  await cargarProductos();
  await cargarCarrito();
}
