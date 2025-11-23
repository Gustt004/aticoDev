const db = require("../db/tienda");

// Obtener carrito de un usuario
function obtenerCarrito(usuario_id) {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT c.id, p.nombre, p.precio, c.cantidad, (p.precio * c.cantidad) as subtotal
      FROM carrito c
      JOIN productos p ON c.producto_id = p.id
      WHERE c.usuario_id = ?
    `;
    db.all(query, [usuario_id], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Agregar o actualizar producto en el carrito
function agregarAlCarrito(usuario_id, producto_id, cantidad) {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO carrito (usuario_id, producto_id, cantidad)
      VALUES (?, ?, ?)
      ON CONFLICT(usuario_id, producto_id)
      DO UPDATE SET cantidad = cantidad + excluded.cantidad
    `;
    db.run(query, [usuario_id, producto_id, cantidad], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, usuario_id, producto_id, cantidad });
    });
  });
}

// Eliminar producto del carrito
function eliminarDelCarrito(usuario_id, producto_id) {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM carrito WHERE usuario_id = ? AND producto_id = ?", [usuario_id, producto_id], function (err) {
      if (err) reject(err);
      else resolve({ eliminados: this.changes });
    });
  });
}

// Vaciar carrito
function vaciarCarrito(usuario_id) {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM carrito WHERE usuario_id = ?", [usuario_id], function (err) {
      if (err) reject(err);
      else resolve({ eliminados: this.changes });
    });
  });
}

module.exports = { obtenerCarrito, agregarAlCarrito, eliminarDelCarrito, vaciarCarrito };
