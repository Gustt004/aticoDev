const db = require("../db/tienda");
const bcrypt = require("bcrypt");

// Crear usuario
function crearUsuario(username, email, password, rol = "usuario") {
  return new Promise(async (resolve, reject) => {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const query = `
        INSERT INTO usuarios (username, email, password, rol)
        VALUES (?, ?, ?, ?)
      `;
      db.run(query, [username, email, hashedPassword, rol], function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, username, email, rol });
      });
    } catch (err) {
      reject(err);
    }
  });
}

// Buscar usuario por email
function buscarPorEmail(email) {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM usuarios WHERE email = ?", [email], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Validar login (comparar contraseña)
async function validarUsuario(email, password) {
  try {
    const user = await buscarPorEmail(email);
    if (!user) return null;

    const match = await bcrypt.compare(password, user.password);
    if (!match) return null;

    return { id: user.id, username: user.username, email: user.email, rol: user.rol };
  } catch (err) {
    throw err;
  }
}

module.exports = { crearUsuario, buscarPorEmail, validarUsuario };
