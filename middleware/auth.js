function authMiddleware(rolRequerido = null) {
    return (req, res, next) => {
      if (!req.session.user) return res.status(401).send("No autorizado.");
      if (rolRequerido && req.session.user.rol !== rolRequerido)
        return res.status(403).send("Acceso denegado.");
      next();
    };
  }
  
  module.exports = authMiddleware;
  