// Comportamiento compartido de las plantillas de /demos.
(function () {
  // Aviso "plantilla de demostración" solo cuando se abre fuera de la galería.
  if (window.self === window.top) document.documentElement.classList.add("es-pantalla-completa");

  // Menú en celular.
  var boton = document.querySelector(".menu-boton");
  var nav = document.querySelector(".nav");
  if (boton && nav) {
    boton.addEventListener("click", function () {
      var abierto = nav.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", String(abierto));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) nav.classList.remove("abierto");
    });
  }

  // Aparición al hacer scroll.
  var elementos = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("visible");
            obs.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    elementos.forEach(function (el) { obs.observe(el); });
  } else {
    elementos.forEach(function (el) { el.classList.add("visible"); });
  }

  // El formulario de contacto arma el mensaje y abre WhatsApp.
  var form = document.querySelector(".formulario");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var texto =
        "Hola Adrián, vi la plantilla " + form.dataset.plantilla + " y me interesa una página así.\n\n" +
        "Nombre: " + (d.get("nombre") || "") + "\n" +
        "Teléfono: " + (d.get("telefono") || "") + "\n" +
        "Interés: " + (d.get("interes") || "") + "\n" +
        "Mensaje: " + (d.get("mensaje") || "");
      window.open("https://wa.me/" + form.dataset.wa + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    });
  }
})();
