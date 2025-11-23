document.addEventListener("DOMContentLoaded", () => {
  const btnLogout = document.getElementById("btnLogout");

  if (btnLogout) {
    btnLogout.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          const msg = await res.text();
          throw new Error(msg || "Error al cerrar sesión.");
        }

        // ✅ Redirige siempre al login tras cerrar sesión
        window.location.href = "/login.html";
      } catch (err) {
        console.error("Error al cerrar sesión:", err);
        alert("No se pudo cerrar sesión. Intenta nuevamente.");
      }
    });
  }
});
