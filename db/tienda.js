const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// 📌 Ruta de la base de datos
const dbPath = path.resolve(__dirname, "tienda.db");

// 📌 Conexión a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Error al conectar con la base de datos:", err.message);
  } else {
    console.log("✅ Conectado a la base de datos 'tienda.db'");
  }
});

// 📌 Crear tablas si no existen
db.serialize(() => {
  // Usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      rol TEXT CHECK(rol IN ('admin','usuario')) NOT NULL DEFAULT 'usuario',
      activo INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Productos
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      precio REAL NOT NULL,
      stock INTEGER NOT NULL CHECK(stock >= 0),
      imagen TEXT,
      categoria TEXT,
      estado TEXT CHECK(estado IN ('activo','inactivo')) DEFAULT 'activo',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP
    )
  `);

  // Carrito
  db.run(`
    CREATE TABLE IF NOT EXISTS carrito (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      producto_id INTEGER NOT NULL,
      cantidad INTEGER NOT NULL CHECK(cantidad > 0),
      UNIQUE(usuario_id, producto_id),
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY(producto_id) REFERENCES productos(id) ON DELETE CASCADE
    )
  `);

  // Pedidos
  db.run(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      total REAL NOT NULL,
      estado TEXT CHECK(estado IN ('pendiente','pagado','enviado','cancelado')) DEFAULT 'pendiente',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    )
  `);

  // Detalles de pedidos
  db.run(`
    CREATE TABLE IF NOT EXISTS pedido_detalles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      producto_id INTEGER NOT NULL,
      cantidad INTEGER NOT NULL CHECK(cantidad > 0),
      precio_unitario REAL NOT NULL,
      FOREIGN KEY(pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
      FOREIGN KEY(producto_id) REFERENCES productos(id) ON DELETE CASCADE
    )
  `);

  // Índices para mejorar búsquedas
  db.run("CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email)");
  db.run("CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria)");
  db.run("CREATE INDEX IF NOT EXISTS idx_carrito_usuario ON carrito(usuario_id)");
  db.run("CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(usuario_id)");
});

module.exports = db;
