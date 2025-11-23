const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

// ==============================
// IMPORTACIÓN DE RUTAS
// ==============================
const usuariosRoutes = require("./routes/usuarios");
const productosRoutes = require("./routes/productos");
const carritoRoutes = require("./routes/carrito");
const pedidosRoutes = require("./routes/pedidos");

const app = express();

// ==============================
// MIDDLEWARES GLOBALES
// ==============================
app.use(express.static(path.join(__dirname, "public"))); // Frontend
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // Imágenes subidas
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configuración de sesiones
app.use(
  session({
    secret: "mi_secreto_seguro", // ⚠️ cambialo en producción
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true }, // secure:true si usas HTTPS
  })
);

// ==============================
// RUTAS PRINCIPALES
// ==============================
app.use("/usuarios", usuariosRoutes);
app.use("/productos", productosRoutes);
app.use("/carrito", carritoRoutes);
app.use("/pedidos", pedidosRoutes);

// ==============================
// SERVER LISTEN
// ==============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});
