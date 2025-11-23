// public/js/productos.js
let productos = [];
let editingId = null;

// ============================
// DOMContentLoaded
// ============================
document.addEventListener("DOMContentLoaded", async () => {
  await checkSession();
  await cargarProductos();

  // Formulario
  const form = document.getElementById("productoForm");
  form.addEventListener("submit", handleFormSubmit);
  document.getElementById("limpiarForm").addEventListener("click", limpiarFormulario);

  // Previsualización de imagen
  document.getElementById("imagen").addEventListener("change", previsualizarImagen);

  // Logout
  const logoutBtn = document.getElementById("logout");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
});

// ============================
// SESIÓN
// ============================
async function checkSession() {
  try {
    const res = await fetch("/check-session");
    if (!res.ok) throw new Error("No se pudo verificar sesión.");

    const data = await res.json();
    if (!data.loggedIn || data.user.rol !== "admin") {
      window.location.href = "../login.html";
      return;
    }
    document.getElementById("user-info").textContent = `Hola, ${data.user.username}`;
    document.getElementById("logout").style.display = "inline-block";
  } catch (err) {
    console.error("Error verificando sesión:", err);
    alert("Error al verificar sesión. Recargue la página.");
  }
}

// ============================
// LOGOUT
// ============================
async function logout() {
  try {
    const res = await fetch("/logout", { method: "POST" });
    if (!res.ok) throw new Error("Error al cerrar sesión.");
    window.location.href = "../login.html";
  } catch (err) {
    console.error(err);
    alert("No se pudo cerrar sesión.");
  }
}

// ============================
// CARGAR PRODUCTOS
// ============================
async function cargarProductos() {
  try {
    const res = await fetch("/productos");
    if (!res.ok) throw new Error("Error al obtener productos.");
    productos = await res.json();
    renderizarTabla();
  } catch (err) {
    console.error(err);
    alert("No se pudieron cargar los productos.");
  }
}

// ============================
// RENDER TABLA PRODU
