const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const uploadDir = path.join(__dirname, "../public/images/menu");

// Eliminar una foto
router.delete("/:nombre", (req, res) => {
  const nombre = req.params.nombre;
  const filePath = path.join(uploadDir, nombre);

  fs.unlink(filePath, (err) => {
    if (err) {
      console.error("Error al eliminar imagen:", err);
      return res.status(500).json({ error: "No se pudo eliminar la imagen" });
    }
    res.json({ mensaje: "Imagen eliminada correctamente" });
  });
});

module.exports = router;
