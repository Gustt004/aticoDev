// public/js/registro.js
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registerForm");
    const mensajeDiv = document.getElementById("mensaje");
    const submitBtn = document.getElementById("submitBtn");
  
    // 🔹 Redirección automática si hay sesión activa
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
  
    // 🔹 Función para mostrar mensajes en pantalla
    function mostrarMensaje(msg, tipo) {
      mensajeDiv.textContent = msg;
      mensajeDiv.className = `mensaje ${tipo}`;
      setTimeout(() => {
        mensajeDiv.textContent = "";
        mensajeDiv.className = "mensaje";
      }, 5000);
    }
  
    // 🔹 Manejo del formulario de registro
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
  
      const nombre = document.getElementById("nombre").value.trim();
      const apellido = document.getElementById("apellido").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();
      const perfil = document.getElementById("perfil").value;
  
      if (!nombre || !apellido || !email || !password || !perfil) {
        mostrarMensaje("Todos los campos son obligatorios.", "error");
        return;
      }
  
      if (password.length < 8) {
        mostrarMensaje("La contraseña debe tener al menos 8 caracteres.", "error");
        return;
      }
  
      submitBtn.disabled = true;
      submitBtn.textContent = "Registrando...";
  
      try {
        const res = await fetch("/usuarios/registro", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre, apellido, email, password, rol: perfil }),
        });
  
        const data = await res.json();
  
        if (res.ok) {
          mostrarMensaje("Registro exitoso. Redirigiendo a login...", "success");
          form.reset();
          setTimeout(() => window.location.href = "/login.html", 2000);
        } else {
          mostrarMensaje(data.error || "Error al registrar usuario.", "error");
        }
      } catch (err) {
        console.error("Error en el registro:", err);
        mostrarMensaje("No se pudo conectar al servidor.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Registrar";
      }
    });
  });
  