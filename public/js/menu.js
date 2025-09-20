document.addEventListener("DOMContentLoaded", async () => {
  const contenedorMenu = document.getElementById("menuContainer");
  const contenedor = document.getElementById("menu-dinamico");
  const socket = io(); // 🔹 Solo aquí

  // 🔹 Cargar menú simple
  async function cargarMenuPublico() {
    try {
      if (!contenedorMenu) {
        console.warn("⚠️ No se encontró el contenedor #menuContainer en el DOM");
        return;
      }

      const res = await fetch("/api/menu");
      const platos = await res.json();

      // Limpiar antes de volver a pintar
      contenedorMenu.innerHTML = "";

      platos.forEach(plato => {
        const item = document.createElement("div");
        item.classList.add("plato-publico");
        item.innerHTML = `
          <h3>${plato.nombre_plato}</h3>
          <p>${plato.descripcion}</p>
          <p><strong>$${parseFloat(plato.precio).toFixed(2)}</strong></p>
        `;
        contenedorMenu.appendChild(item);
      });
    } catch (error) {
      console.error("❌ Error cargando menú público:", error);
    }
  }

  // 🔹 Cargar menú dinámico
  async function cargarMenuDinamico() {
    try {
      const res = await fetch("/api/menu");
      const platos = await res.json();

      function crearSeccion(titulo, platos) {
        if (platos.length === 0) return "";
        const items = platos.map(plato => `
          <div class="plato">
            <h4>${plato.nombre_plato}</h4>
            <p>${plato.descripcion}</p>
            <p><strong>$${Number(plato.precio).toLocaleString('es-CO', { minimumFractionDigits: 0 })}</strong></p>
            <p><em>${plato.categoria}</em></p>
          </div>
        `).join("");

        return `
          <section class="categoria">
            <h3>${titulo}</h3>
            <div class="platos">${items}</div>
          </section>
        `;
      }

      const hoy = new Date();
      const esDomingo = hoy.getDay() === 0; // 0 es domingo

      const platosDelDia = platos.filter(p => p.categoria === "Plato del Día");
      const recomendadosChef = platos.filter(p => p.categoria === "Recomendado del Chef");
      const opcionales = platos.filter(p => p.categoria === "Platos Opcionales");
      const especiales = platos.filter(p => p.categoria === "Platos Especiales");

      let html = "";

      if (esDomingo) {
        html += crearSeccion("El Recomendado del Chef", recomendadosChef);
      } else {
        html += crearSeccion("Plato del Día", platosDelDia);
      }

      html += crearSeccion("Platos Opcionales", opcionales);
      html += crearSeccion("Platos Especiales", especiales);

      contenedor.innerHTML = html;
    } catch (error) {
      console.error("❌ Error cargando menú dinámico:", error);
    }
  }

  // cargar menú al entrar
  cargarMenuPublico();
  cargarMenuDinamico();

  // refrescar en tiempo real
  socket.on("actualizar_menu", () => {
    console.log("♻️ Menú actualizado automáticamente");
    cargarMenuPublico();
    cargarMenuDinamico();
  });

  // debug conexión
  socket.on("connect", () => {
    console.log("✅ Conectado al servidor de sockets:", socket.id);
  });
});
