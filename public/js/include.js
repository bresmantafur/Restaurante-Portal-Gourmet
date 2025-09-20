async function includeHTML(id, file) {
  try {
    const el = document.getElementById(id);
    const res = await fetch(file);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const html = await res.text();
    el.innerHTML = html;
  } catch (err) {
    console.error(`Error cargando ${file}:`, err);
  }
}