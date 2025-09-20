document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formComentario");
  const contenedor = document.getElementById("comentariosContainer");
  const socket = io();
  // Enviar comentario (queda pendiente hasta que admin lo apruebe)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = form.nombre.value.trim();
    const mensaje = form.mensaje.value.trim();

    if (!nombre || !mensaje) return;

    const res = await fetch("/api/comentarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, comentario: mensaje }) // 👈 ahora sí "mensaje"
    });

    if (res.ok) {
      alert("✅ Tu comentario fue enviado y está pendiente de aprobación.");
      form.reset();

       // 👇 AVISAR AL SERVIDOR que hay un nuevo comentario
      socket.emit("nuevo_comentario"); 

    } else {
      console.error("Error al insertar comentario");
    }
  });
  
  // cuando llegue el evento, recargar lista de comentarios sin refresh
  socket.on("actualizar_comentarios", () => {
    console.log("📢 Comentarios actualizados automáticamente");
    cargarComentarios(); // 👈 si ya tienes esta función, se reutiliza
  });

  // Cargar solo comentarios aprobados
  async function cargarComentarios() {
    try {
      const res = await fetch("/api/comentarios/aprobados"); // 👈 solo aprobados
      if (!res.ok) throw new Error("Error al obtener comentarios");
      const comentarios = await res.json();

      contenedor.innerHTML = "";
      comentarios.forEach(c => {
        const div = document.createElement("div");
        div.classList.add("comentario");
        div.innerHTML = `
          <strong>${c.nombre}</strong>
          <p>${c.mensaje}</p>
        `;
        contenedor.appendChild(div);
      });
    } catch (error) {
      console.error(error);
    }
  }

  cargarComentarios();
});

document.addEventListener("DOMContentLoaded", () => {
  includeHTML("header", "/header.html");
  includeHTML("footer", "/footer.html");
});




