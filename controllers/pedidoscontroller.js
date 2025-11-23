const db = require("../db/tienda");

const pedidosController = {
  crearPedido: (usuarioId, callback) => {
    db.all("SELECT * FROM carrito WHERE usuario_id = ?", [usuarioId], (err, carrito) => {
      if (err) return callback(err);
      if (carrito.length === 0) return callback(new Error("El carrito está vacío"));

      db.run("INSERT INTO pedidos (usuario_id, fecha, estado) VALUES (?, datetime('now'), ?)", 
        [usuarioId, "pendiente"], 
        function (err) {
          if (err) return callback(err);
          const pedidoId = this.lastID;

          carrito.forEach(item => {
            db.run("INSERT INTO pedido_detalles (pedido_id, producto_id, cantidad) VALUES (?, ?, ?)", 
              [pedidoId, item.producto_id, item.cantidad]);
          });

          db.run("DELETE FROM carrito WHERE usuario_id = ?", [usuarioId]);
          callback(null, { success: true, pedidoId });
        }
      );
    });
  },

  listarPedidos: (usuarioId, callback) => {
    db.all("SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY fecha DESC", [usuarioId], callback);
  }
};

module.exports = pedidosController;
