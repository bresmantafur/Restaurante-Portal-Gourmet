// Obtener todos los comentarios (para admin)
app.get("/api/comentarios", async (req, res) => {
  const result = await pool.query("SELECT * FROM comentarios ORDER BY id DESC");
  res.json(result.rows); // si es PostgreSQL
});

// Insertar un comentario (cuando el cliente envía uno nuevo)
app.post("/api/comentarios", async (req, res) => {
  const { nombre, mensaje } = req.body;
  await pool.query(
    "INSERT INTO comentarios (nombre, mensaje, aprobado) VALUES ($1, $2, false)",
    [nombre, mensaje]
  );
  res.json({ success: true });
});

// Aprobar un comentario
app.put("/api/comentarios/aprobar/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE comentarios SET aprobado = true WHERE id = $1", [id]);
  res.json({ success: true });
});

// Eliminar un comentario
app.delete("/api/comentarios/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM comentarios WHERE id = $1", [id]);
  res.json({ success: true });
});

// Obtener solo comentarios aprobados (para comentarios.html)
app.get("/api/comentarios/aprobados", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM comentarios WHERE aprobado = true ORDER BY id DESC"
  );
  res.json(result.rows);
});
module.exports = router