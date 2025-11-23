const express = require("express");
const router = express.Router();
const pedidosController = require("../controllers/pedidosController");

// Middleware de autenticación
function auth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "No autorizado" });
  next();
}

// Crear pedido desde carrito
router.post("/", auth, (req, res) => {
  pedidosController.crearPedido(req.session.user.id, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// Listar pedidos del usuario
router.get("/", auth, (req, res) => {
  pedidosController.listarPedidos(req.session.user.id, (err, pedidos) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(pedidos);
  });
});

module.exports = router;
