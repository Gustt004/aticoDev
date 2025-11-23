const express = require("express");
const router = express.Router();
const carritoController = require("../controllers/carritoController");

// Middleware de autenticación
function auth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "No autorizado" });
  next();
}

// Obtener carrito
router.get("/", auth, (req, res) => carritoController.obtenerCarrito(req.session.user.id).then(res.json).catch(err => res.status(500).json({ error: err.message })));

// Agregar producto al carrito
router.post("/", auth, (req, res) => {
  const { producto_id, cantidad } = req.body;
  carritoController.agregarAlCarrito(req.session.user.id, producto_id, cantidad)
    .then(res.json)
    .catch(err => res.status(500).json({ error: err.message }));
});

// Eliminar producto del carrito
router.delete("/:producto_id", auth, (req, res) => {
  carritoController.eliminarDelCarrito(req.session.user.id, req.params.producto_id)
    .then(res.json)
    .catch(err => res.status(500).json({ error: err.message }));
});

module.exports = router;
