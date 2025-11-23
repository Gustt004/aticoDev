const db = require("../db/tienda");

// ==============================
// LISTAR PRODUCTOS
// ==============================

// Solo activos (vista cliente)
function listarProductosActivos() {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM productos WHERE estado = 'activo'", [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Todos (vista administrador)
function listarProductosAdmin() {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM productos", [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// ==============================
// CREAR PRODUCTO
// ==============================
function crearProducto({ nombre, descripcion, precio, stock, imagen, categoria }) {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO productos (nombre, descripcion, precio, stock, imagen, categoria, estado)
      VALUES (?, ?, ?, ?, ?, ?, 'activo')
    `;
    db.run(query, [nombre, descripcion, precio, stock, imagen, categoria], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, nombre, precio, stock, imagen, categoria });
    });
  });
}

// ==============================
// ACTUALIZAR PRODUCTO
// ==============================
function actualizarProducto(id, { nombre, descripcion, precio, stock, imagen, categoria, estado }) {
  return new Promise((resolve, reject) => {
    // Si no se pasa imagen nueva, no la actualizamos
    let query = `
      UPDATE productos
      SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ?, estado = ?, updated_at = CURRENT_TIMESTAMP
      ${imagen ? ", imagen = ?" : ""}
      WHERE id = ?
    `;

    let params = [nombre, descripcion, precio, stoc]()
