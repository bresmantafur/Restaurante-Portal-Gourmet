const express = require("express");
const router = express.Router();
const db = require("../database/db");

// Lista negra de palabras prohibidas
const palabrasProhibidas = ["tonto", "malo", "feo", "idiota", "estúpido"]; 

// Filtrar palabras ofensivas
function contienePalabrasOfensivas(texto) {
  const regex = new RegExp(`\\b(${palabrasProhibidas.join("|")})\\b`, "i");
  return regex.test(texto);
}


// Todos los comentarios (aprobados y pendientes) -> solo para debug o admin
router.get("/", (req, res) => {
  db.query("SELECT * FROM comentarios ORDER BY fecha DESC", (err, resultados) => {
    if (err) return res.status(500).json({ error: "Error al obtener comentarios" });
    res.json(resultados);
  });
});

// Solo comentarios aprobados (público)
router.get("/aprobados", (req, res) => {
  db.query("SELECT * FROM comentarios WHERE aprobado = 1 ORDER BY fecha DESC", (err, resultados) => {
    if (err) return res.status(500).json({ error: "Error al obtener comentarios aprobados" });
    res.json(resultados);
  });
});

// Solo comentarios pendientes (panel admin)
router.get("/pendientes", (req, res) => {
  db.query("SELECT * FROM comentarios WHERE aprobado = 0 ORDER BY fecha DESC", (err, resultados) => {
    if (err) return res.status(500).json({ error: "Error al obtener comentarios pendientes" });
    res.json(resultados);
  });
});



// Insertar nuevo comentario (queda pendiente por aprobación)
router.post("/", (req, res) => {
    console.log(req.body);
  const { nombre, comentario } = req.body;

  if (!nombre || !comentario) {
    return res.status(400).json({ error: "Nombre y comentario son obligatorios" });
  }

  if (contienePalabrasOfensivas(comentario)) {
    return res.status(400).json({ error: "Tu comentario contiene palabras inapropiadas" });
  }

    db.query(
    "INSERT INTO comentarios (nombre, mensaje, aprobado, fecha) VALUES (?, ?, 0, NOW())",
    [nombre, comentario],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Error al guardar comentario" });
      }

      // Emitir evento de forma segura
      const io = req.app.get("io");
      if (io) {
        io.emit("actualizar_comentarios");
        console.log("📢 Evento actualizar_comentarios emitido (nuevo)");
      }

      // Enviar la respuesta solo UNA vez
      return res.json({ mensaje: "Comentario enviado para revisión" });
    }
  );
});


// Aprobar comentario
router.put("/aprobar/:id", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE comentarios SET aprobado = 1 WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: "Error al aprobar comentario" });
    res.json({ mensaje: "Comentario aprobado" });

    // 🔥 Emitir evento cuando se apruebe
   
  req.app.get("io").emit("actualizar_comentarios");
  console.log("📢 Evento actualizar_comentarios emitido (aprobado)");


  });
});


// Eliminar comentario
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM comentarios WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: "Error al eliminar comentario" });
    res.json({ mensaje: "Comentario eliminado" });

    // 🔥 Emitir evento cuando se elimine
    req.app.get("io").emit("actualizar_comentarios");
    console.log("📢 Evento actualizar_comentarios emitido (eliminado)");
  });
});

module.exports = router