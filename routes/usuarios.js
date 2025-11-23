const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/usuariosController");

// Registro de usuario
router.post("/registro", async (req, res) => {
  const { nombre, apellido, email, password, rol } = req.body;

  if (!nombre || !apellido || !email || !password || !rol) {
    return res.status(400).json({ error: "Todos los campos son obligatorios" });
  }

  try {
    const nuevoUsuario = await usuariosController.crearUsuario(
      `${nombre} ${apellido}`,
      email,
      password,
      rol
    );
    res.json({ mensaje: "Usuario registrado exitosamente", usuario: nuevoUsuario });
  } catch (err) {
    console.error("Error al registrar usuario:", err);
    res.status(500).json({ error: "Error al registrar usuario", detalle: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await usuariosController.validarUsuario(email, password);
    if (!user) return res.status(401).json({ error: "Credenciales incorrectas" });

    // Guardar en sesión
    req.session.user = user;
    res.json({ mensaje: "Login exitoso", user });
  } catch (err) {
    res.status(500).json({ error: "Error en login", detalle: err.message });
  }
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy();
  res.json({ mensaje: "Sesión cerrada" });
});

// Perfil
router.get("/perfil", (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: "No autenticado" });
  res.json(req.session.user);
});

// Check session
router.get("/check-session", (req, res) => {
  if (req.session.user) {
    return res.json({ loggedIn: true, user: req.session.user });
  }
  res.json({ loggedIn: false });
});

module.exports = router;
