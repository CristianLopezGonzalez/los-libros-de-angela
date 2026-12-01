// Aplica el color y el tema guardados antes de pintar, para que no parpadee (ver src/lib/appearance.ts).
// Va en un archivo aparte (no en línea) para que la política de seguridad no tenga que permitir scripts en línea.
try {
  var a = localStorage.getItem("libros-accent") || "azul"
  var t = localStorage.getItem("libros-theme") || "system"
  document.documentElement.dataset.accent = a
  document.documentElement.dataset.shelfAccent = localStorage.getItem("libros-shelf-accent") || "igual"
  document.documentElement.dataset.shelfPaper = localStorage.getItem("libros-shelf-paper") || "normal"
  if (t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches)) document.documentElement.classList.add("dark")
} catch (e) {}
