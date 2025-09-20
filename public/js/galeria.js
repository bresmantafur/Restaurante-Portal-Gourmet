let imagenes = []; // Guardará todas las imágenes clickeables
    let indiceActual = 0;

    // Recolectar imágenes y asignar click
    document.addEventListener("DOMContentLoaded", () => {
        imagenes = Array.from(document.querySelectorAll('.plato img'));
        imagenes.forEach((img, i) => {
        img.addEventListener('click', function (e) {
            e.stopPropagation(); // No cerrar lightbox si clic en imagen
            abrirLightbox(i);
        });
        });
    });

    function abrirLightbox(indice) {
        indiceActual = indice;
        const lightbox = document.getElementById("lightbox");
        const img = document.getElementById("lightbox-img");
        img.src = imagenes[indice].src;
        lightbox.style.display = "flex";
    }

    function cerrarLightbox() {
        document.getElementById("lightbox").style.display = "none";
    }

    function navegar(direccion, event) {
        event.stopPropagation(); // Prevenir que cierre el lightbox
        indiceActual = (indiceActual + direccion + imagenes.length) % imagenes.length;
        document.getElementById("lightbox-img").src = imagenes[indiceActual].src;
    }

  document.addEventListener("DOMContentLoaded", async () => {
    const contenedor = document.getElementById("contenedorGaleria");

    try {
      const res = await fetch("/api/fotos");
      const fotos = await res.json();

      contenedor.innerHTML = "";
      fotos.forEach((foto, index) => {
        const div = document.createElement("div");
        div.classList.add("plato");
        div.innerHTML = `
          <div class="foto-principal" onclick="abrirLightbox(${index})">
            <img src="${foto}" alt="Imagen de la galería" />
          </div>
        `;
        contenedor.appendChild(div);
      });

      // actualizar lista de imágenes clickeables
      imagenes = Array.from(document.querySelectorAll('#contenedorGaleria img'));
      imagenes.forEach((img, i) => {
        img.addEventListener('click', function (e) {
          e.stopPropagation();
          abrirLightbox(i);
        });
      });
    } catch (error) {
      console.error("Error al cargar galería:", error);
      contenedor.innerHTML = "<p>No se pudieron cargar las imágenes.</p>";
    }
  });
// --- Control con teclado ---
document.addEventListener("keydown", (event) => {
  const lightbox = document.getElementById("lightbox");
  if (lightbox.style.display === "flex") {
    if (event.key === "ArrowLeft") {
      navegar(-1, event); // flecha izquierda
    } else if (event.key === "ArrowRight") {
      navegar(1, event);  // flecha derecha
    } else if (event.key === "Escape") {
      cerrarLightbox();   // tecla ESC cierra
    }
  }
});
