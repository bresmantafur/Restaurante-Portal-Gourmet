const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const app = express();
const pg = require('pg');
const { Server } = require("socket.io");
const http = require("http");
const multer = require("multer");
const fs = require("fs");

const server = http.createServer(app);
const io = require("socket.io")(server);
app.set("io", io);

const fotosRoutes = require('./routes/fotos');
app.use('/api/fotos', fotosRoutes);

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Configuración de Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "public/images/menu")); // guarda en /public/images/galeria
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // nombre único
  }
});
const upload = multer({ storage });

// Endpoint para subir foto
app.post("/api/fotos", upload.single("foto"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No se subió ninguna imagen" });
  }
  const url = `/images/menu/${req.file.filename}`;
  res.json({ url });
});

app.get("/api/fotos", (req, res) => {
  const galeriaPath = path.join(__dirname, "public/images/menu");
  fs.readdir(galeriaPath, (err, files) => {
    if (err) return res.status(500).json({ error: "No se pudo leer la galería" });

    const urls = files.map(file => `/images/menu/${file}`);
    res.json(urls);
  });
});

// Cuando alguien se conecta
io.on("connection", (socket) => {
  console.log("Cliente conectado");

  // Escuchar por cambios en comentarios si quieres
  socket.on("nuevo_comentario", () => {
    io.emit("actualizar_comentarios"); // Notifica a todos
  });

  socket.on("nuevo_plato", () => {
    io.emit("actualizar_menu"); // Notifica a todos
  });
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


const menuRoutes = require('./routes/menu');
app.use('/api/menu', menuRoutes); // <-- Después de bodyParser ✅

const comentariosRoutes = require('./routes/comentarios');
app.use('/api/comentarios', comentariosRoutes); // <-- Después de bodyParser ✅

app.use(session({
    secret: 'adminSecret123', // cambia esto por seguridad en producción
    resave: false,
    saveUninitialized: true
}));

// Servir estáticos desde /public
app.use(express.static(path.join(__dirname, 'public')));

// Servir archivos desde /partials
app.use(express.static(path.join(__dirname, 'partials')));

// Página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Página del Menú
app.get('/menu', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'menu.html'));
});
// Página de la Galería
app.get('/galeria', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'galeria.html'));
});

// Página de Comentarios
app.get('/comentarios', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'comentarios.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});