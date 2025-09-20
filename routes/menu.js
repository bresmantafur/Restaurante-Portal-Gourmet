const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Insertar nuevo plato
router.post('/', (req, res) => {
  const { nombre_plato, descripcion, precio, categoria } = req.body;
  if (!nombre_plato || !precio || !categoria) { // quitamos 'descripcion'
    return res.status(400).send("Faltan campos obligatorios");
  }



  const sql = 'INSERT INTO menu (nombre_plato, descripcion, precio, categoria) VALUES (?, ?, ?, ?)';
  db.query(sql, [nombre_plato, descripcion || "", precio, categoria], (err, result) => {
    if (err) return res.status(500).send(err);
    res.status(201).send("Plato insertado correctamente");
  });
});

// Obtener lista de platos
router.get('/', (req, res) => {
  db.query('SELECT * FROM menu ORDER BY id DESC', (err, rows) => {
    if (err) return res.status(500).send(err);
    res.json(rows);
  });
});

//Actualizar un plato
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nombre_plato, descripcion, precio, categoria } = req.body;
  if (!nombre_plato || !precio || !categoria) { // quitamos 'descripcion'
    return res.status(400).send("Faltan campos obligatorios");
  }

  const sql = 'UPDATE menu SET nombre_plato = ?, descripcion = ?, precio = ?, categoria = ? WHERE id = ?';
  db.query(sql, [nombre_plato, descripcion || null, precio, categoria, id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.affectedRows === 0) {
      return res.status(404).send("Plato no encontrado");
    }
    res.send("Plato actualizado correctamente");
  });
});

//eliminar un plato
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM menu WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.affectedRows === 0) {
      return res.status(404).send("Plato no encontrado");
    } 
    req.app.get('io').emit('actualizar_menu');
    console.log("📢 Evento actualizar_menu emitido");
    res.send("Plato eliminado correctamente");
  });
});


module.exports = router;

