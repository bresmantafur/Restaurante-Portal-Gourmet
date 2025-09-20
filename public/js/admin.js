document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const passwordInput = document.getElementById("password");
  const adminPanel = document.getElementById("adminPanel");
  const navButtons = document.querySelectorAll(".admin-nav button");
  const sections = document.querySelectorAll(".admin-section");

  const formPlato = document.getElementById("formPlato");
  const listaPlatos = document.getElementById("listaPlatos");
  const listaComentarios = document.getElementById("listaComentarios");
  const formFoto = document.getElementById("formFoto");
  const listaFotos = document.getElementById("listaFotos");

  const validPassword = "gourmet123";

  // --- LOGIN ADMIN ---
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pass = passwordInput.value;
    if (pass === validPassword) {
      loginForm.classList.add("hidden");
      adminPanel.classList.remove("hidden");
    } else {
      alert("Contraseña incorrecta");
      passwordInput.value = "";
    }
  });

  // --- NAVEGACIÓN ENTRE SECCIONES ---
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const sectionToShow = btn.dataset.section;
      sections.forEach((section) => {
        section.classList.remove("active");
      });
      document.getElementById(sectionToShow).classList.add("active");
    });
  });

  // --- GESTIÓN DE PLATOS ---
  formPlato?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const datos = {
      nombre_plato: formPlato.nombre_plato.value,
      descripcion: formPlato.descripcion.value,
      precio: parseFloat(formPlato.precio.value),
      categoria: formPlato.categoria.value
    };

    const id = formPlato.dataset.id;

    const res = await fetch(id ? `/api/menu/${id}` : "/api/menu", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });

    if (res.ok) {
      console.log("✅ Plato agregado/actualizado");
      socket.emit("nuevo_plato"); // 🔔 Notificar a todos los clientes
      formPlato.reset();
      delete formPlato.dataset.id;
      cargarMenu();
    }
  });

  async function cargarMenu() {
    const res = await fetch("/api/menu");
    const platos = await res.json();

    listaPlatos.innerHTML = "";
    platos.forEach(plato => {
      const div = document.createElement("div");
      div.classList.add("plato");
      div.dataset.id = plato.id;
      div.dataset.categoria = plato.categoria;
      div.innerHTML = `
        <h3>${plato.nombre_plato}</h3>
        <p>${plato.descripcion}</p>
        <p><strong>$${Number(plato.precio).toLocaleString('es-CO', { minimumFractionDigits: 0 })}</strong></p>
        <p><em>${plato.categoria}</em></p>
        <div class="acciones">
          <button onclick="editarPlato(${plato.id})">✏️</button>
          <button onclick="eliminarPlato(${plato.id})">🗑️</button>
        </div>
      `;
      listaPlatos.appendChild(div);
    });
  }

  window.eliminarPlato = async (id) => {
    if (confirm("¿Estás seguro de eliminar este plato?")) {
      await fetch(`/api/menu/${id}`, { method: "DELETE" });
      cargarMenu();
    }
  };

  window.editarPlato = (id) => {
    const plato = document.querySelector(`.plato[data-id="${id}"]`);
    if (plato) {
      formPlato.nombre_plato.value = plato.querySelector("h3").textContent;
      formPlato.descripcion.value = plato.querySelector("p").textContent;
      formPlato.precio.value = plato.querySelector("strong").textContent.replace("$", "");
      formPlato.categoria.value = plato.dataset.categoria || "";
      formPlato.dataset.id = id;
    }
  };

  // --- GESTIÓN DE COMENTARIOS ---
  const palabrasProhibidas = ["tonto", "malo", "feo", "idiota", "estúpido"];

  function filtrarComentario(texto) {
    return palabrasProhibidas.some(p => texto.toLowerCase().includes(p));
  }

  async function cargarComentarios() {
    const res = await fetch("/api/comentarios");
    const comentarios = await res.json();

    listaComentarios.innerHTML = "";
    comentarios.forEach(c => {
      const esOfensivo = filtrarComentario(c.mensaje);
      const div = document.createElement("div");
      div.classList.add("mensaje");
      div.innerHTML = `
        <p><strong>${c.nombre}</strong>: ${c.mensaje}</p>
        ${esOfensivo ? '<span class="alerta">⚠ Posible lenguaje ofensivo</span>' : ""}
        <p><em>Estado:</em> ${c.aprobado ? "✅ Aprobado" : "⏳ Pendiente"}</p>
        ${!c.aprobado ? `<button onclick="aprobarComentario(${c.id})">Aprobar</button>` : ""}
        <button onclick="eliminarComentario(${c.id})">Eliminar</button>
      `;
      listaComentarios.appendChild(div);
    });
  }

  window.aprobarComentario = async (id) => {
    await fetch(`/api/comentarios/aprobar/${id}`, { method: "PUT" });
    cargarComentarios();
  };

  window.eliminarComentario = async (id) => {
    if (!confirm("¿Seguro que quieres eliminar este comentario?")) return;
    await fetch(`/api/comentarios/${id}`, { method: "DELETE" });
    cargarComentarios();
  };

  // --- GESTIÓN DE FOTOS ---
  if (formFoto) {
    formFoto.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(formFoto);

      const res = await fetch("/api/fotos", {
        method: "POST",
        body: formData
      });

      if (res.ok) {
        await cargarFotos();
        formFoto.reset();
      } else {
        alert("Error al subir la foto");
      }
    });
  }

  async function cargarFotos() {
    const res = await fetch("/api/fotos");
    const fotos = await res.json();

    listaFotos.innerHTML = "";
    fotos.forEach((foto) => {
      const nombreArchivo = foto.split("/").pop();
      const div = document.createElement("div");
      div.classList.add("foto-item");
      div.innerHTML = `
        <img src="${foto}" alt="foto" />
        <button class="eliminar" data-nombre="${nombreArchivo}">❌ Eliminar</button>
      `;
      listaFotos.appendChild(div);
    });

    // Botones eliminar
    document.querySelectorAll(".eliminar").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nombre = btn.getAttribute("data-nombre");
        if (confirm("¿Seguro que deseas eliminar esta imagen?")) {
          const res = await fetch(`/api/fotos/${nombre}`, { method: "DELETE" });
          if (res.ok) {
            cargarFotos();
          } else {
            alert("Error al eliminar imagen");
          }
        }
      });
    });
  }

  // --- SOCKET.IO ---
  const socket = io();
  socket.on("actualizar_comentarios", () => {
    cargarComentarios();
  });
  socket.on("actualizar_menu", () => {
    cargarMenu();
  });

  // --- INICIALIZAR ---
  cargarMenu();
  cargarComentarios();
  if (listaFotos) cargarFotos();
});
