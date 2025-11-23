// public/js/login.js
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const mensajeDiv = document.getElementById("mensaje");

  // 🔹 Verificar si ya hay sesión activa
  async function checkSession() {
    try {
      const res = await fetch("/usuarios/check-session");
      const data = await res.json();
      if (data.loggedIn) {
        window.location.href =
          data.user.rol === "admin"
            ? "/admin/productos.html"
            : "/user/index.html";
      }
    } catch (err) {
      console.error("Error verificando sesión:", err);
    }
  }

  checkSession();

  // 🔹 Mostrar mensaje en pantalla
  function mostrarMensaje(msg, tipo) {
    mensajeDiv.textContent = msg;
    mensajeDiv.className = `mensaje ${tipo}`;
    setTimeout(() => {
      mensajeDiv.textContent = "";
      mensajeDiv.className = "mensaje";
    }, 5000);
  }

  // 🔹 Manejo del formulario de login
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      mostrarMensaje("Por favor, completa todos los campos.", "error");
      return;
    }

    try {
      const res = await fetch("/usuarios/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        mostrarMensaje("Login exitoso. Redirigiendo...", "success");
        setTimeout(() => {
          window.location.href =
            data.user.rol === "admin"
              ? "/admin/productos.html"
              : "/user/index.html";
        }, 1000);
      } else {
        mostrarMensaje(data.error || "Credenciales incorrectas.", "error");
      }
    } catch (err) {
      console.error("Error en login:", err);
      mostrarMensaje("Error en el servidor. Intenta de nuevo.", "error");
    }
  });
});
