const express = require("express");
const router = express.Router();
const multer = require("multer");
const productosController = require("../controllers/productosController");

// ==============================
// CONFIGURACIÓN MULTER
// ==============================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`)
});
const upload = multer({ storage });

// ==============================
// RUTAS PRODUCTOS
// ==============================

// Listar productos activos (vista cliente)
router.get("/", async (req, res) => {
  try {
    const productos = await productosController.listarProductosActivos();
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: "Error al listar productos activos" });
  }
});

// Listar todos (vista admin)
router.get("/admin", async (req, res) => {
  try {
    const productos = await productosController.listarProductosAdmin();
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: "Error al listar productos (admin)" });
  }
});

// Crear producto
router.post("/", upload.single("imagen"), async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria } = req.body;
    const imagen = req.file ? req.file.filename : null;

    const nuevoProducto = await productosController.crearProducto({
      nombre,
      descripcion,
      precio,
      stock,
      imagen,
      categoria
    });

    res.status(201).json(nuevoProducto);
  } catch (error) {
    res.status(500).json({ error: "Error al crear producto" });
  }
});

// Actualizar producto
router.put("/:id", upload.single("imagen"), async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock, categoria, estado } = req.body;
    const imagen = req.file ? req.file.filename : null;

    const result = await productosController.actualizarProducto(id, {
      nombre,
      descripcion,
      precio,
      stock,
      imagen,
      categoria,
      estado
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

// Eliminar producto (baja lógica)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await productosController.eliminarProducto(id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar producto" });
  }
});

module.exports = router;
