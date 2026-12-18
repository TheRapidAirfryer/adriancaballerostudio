/**
 * Genera la biblioteca de plantillas de sitio web por rubro.
 *
 *   node scripts/plantillas/generar.mjs
 *
 * Lee el contenido de rubros-*.mjs y escribe, por cada rubro, dos sitios
 * estáticos en public/demos/:
 *   <slug>-basica/index.html                 (una sola página)
 *   <slug>-profesional/{index,servicios,nosotros,contacto}.html
 * más el índice src/lib/data/plantillas.generated.json que usa la galería
 * de /plantillas. Los estilos compartidos viven en public/demos/_base/.
 * Las miniaturas (public/demos/_capturas/) se generan con capturas.mjs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import parte1 from "./rubros-1.mjs";
import parte2 from "./rubros-2.mjs";
import parte3 from "./rubros-3.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DEMOS = path.join(RAIZ, "public/demos");
const ICONOS = path.join(RAIZ, "node_modules/lucide-static/icons");
const RUBROS = [...parte1, ...parte2, ...parte3];

// Todos los botones de las plantillas llevan a tu WhatsApp con el nombre de
// la plantilla, así cada vista previa también funciona como contacto.
const WHATSAPP = "50488795325";
const TELEFONO_DEMO = "+504 9000-0000";
const CORREO_DEMO = "info@tunegocio.hn";

// ---------- utilidades ----------

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Lucide ya no trae logos de marcas; estos dos van dibujados a mano.
const cacheIconos = new Map([
  ["facebook", '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'],
  ["instagram", '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'],
]);
function icono(nombre, clase = "ico") {
  if (!cacheIconos.has(nombre)) {
    const svg = fs.readFileSync(path.join(ICONOS, `${nombre}.svg`), "utf8");
    const interior = svg.replace(/<!--.*?-->/s, "").replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    cacheIconos.set(nombre, interior.replace(/\s*\n\s*/g, ""));
  }
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cacheIconos.get(nombre)}</svg>`;
}

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const esClaro = (hex) => luminancia(hex) > 0.3;

function waLink(r, tipo, extra = "") {
  const texto = `Hola Adrián, vi la plantilla "${r.nombre}" (${r.rubro}, ${tipo}) y me interesa una página así para mi negocio.${extra}`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}

function fuentesUrl(r) {
  const fam = [...new Set([r.fuentes.titulos, r.fuentes.texto])]
    .map((f) => `family=${f.replace(/ /g, "+")}:wght@400;500;600;700`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${fam}&display=swap`;
}

function variables(r) {
  const c = r.colores;
  // Si el color principal es muy claro (amarillo, dorado), el texto sobre él
  // va oscuro y los acentos de texto sobre fondo claro usan el color oscuro.
  const sobrePrimario = esClaro(c.primario) ? c.oscuro : "#ffffff";
  const primarioTexto = luminancia(c.primario) > 0.3 ? c.oscuro : c.primario;
  return `:root{--primario:${c.primario};--acento:${c.acento};--oscuro:${c.oscuro};--claro:${c.claro};--sobre-primario:${sobrePrimario};--primario-texto:${primarioTexto};--radio:${r.estilo.radio};--f-titulos:"${r.fuentes.titulos}",Georgia,serif;--f-texto:"${r.fuentes.texto}",system-ui,sans-serif}`;
}

// ---------- piezas visuales ----------

/** Ilustración de marcador (en lugar de foto) con los colores de la marca. */
function arte(r, { icono: ic = r.icono, chips = true, clase = "" } = {}) {
  const chip1 = `<div class="arte__chip arte__chip--1">${icono("star", "ico ico--estrella")}<span><b>${esc(r.cifras.find((x) => x.t.includes("estrella") || x.t.includes("calificación"))?.n ?? "4.9")}</b> reseñas de clientes</span></div>`;
  const chip2 = `<div class="arte__chip arte__chip--2">${icono(r.destacados[0].icono)}<span>${esc(r.destacados[0].titulo)}</span></div>`;
  return `<div class="arte ${clase}" role="img" aria-label="Espacio para foto de ${esc(r.nombre)}"><div class="arte__fondo"></div>${icono(ic, "arte__icono")}${chips ? chip1 + chip2 : ""}</div>`;
}

function logo(r) {
  return `<span class="logo__marca">${icono(r.icono)}</span><span class="logo__nombre">${esc(r.nombre)}</span>`;
}

const tarjetaItem = (it, r, tipo) => `
        <article class="item revelar">
          <span class="item__icono">${icono(it.icono)}</span>
          <h3>${esc(it.titulo)}</h3>
          <p>${esc(it.texto)}</p>
          ${it.precio ? `<p class="item__precio">${esc(it.precio)}</p>` : ""}
          ${tipo === "Profesional" ? `<a class="item__link" href="${waLink(r, tipo, ` Me interesa: ${it.titulo}.`)}" target="_blank" rel="noopener">Consultar ${icono("arrow-right")}</a>` : ""}
        </article>`;

const bloqueDestacados = (r) => `
    <section class="destacados">
      <div class="contenedor destacados__grid">
        ${r.destacados.map((d) => `<div class="destacado revelar"><span class="destacado__icono">${icono(d.icono)}</span><div><h3>${esc(d.titulo)}</h3><p>${esc(d.texto)}</p></div></div>`).join("")}
      </div>
    </section>`;

const bloquePasos = (r) => `
    <section class="seccion">
      <div class="contenedor">
        <header class="encabezado revelar"><p class="antetitulo">Cómo funciona</p><h2>Así de fácil</h2></header>
        <ol class="pasos">
          ${r.pasos.map((p, i) => `<li class="paso revelar"><span class="paso__n">${i + 1}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join("")}
        </ol>
      </div>
    </section>`;

const bloqueTestimonios = (r) => `
    <section class="seccion seccion--suave">
      <div class="contenedor">
        <header class="encabezado revelar"><p class="antetitulo">Testimonios</p><h2>Lo que dicen nuestros clientes</h2></header>
        <div class="testimonios">
          ${r.testimonios.map((t) => `<figure class="testimonio revelar"><div class="testimonio__estrellas">${icono("star").repeat(5)}</div><blockquote>“${esc(t.texto)}”</blockquote><figcaption><span class="testimonio__avatar">${esc(t.nombre[0])}</span><span><b>${esc(t.nombre)}</b><small>${esc(t.detalle)}</small></span></figcaption></figure>`).join("")}
        </div>
      </div>
    </section>`;

const bloqueCifras = (r) => `
    <section class="cifras">
      <div class="contenedor cifras__grid">
        ${r.cifras.map((c) => `<div class="cifra revelar"><b>${esc(c.n)}</b><span>${esc(c.t)}</span></div>`).join("")}
      </div>
    </section>`;

const bloqueFaq = (r) => `
    <section class="seccion">
      <div class="contenedor contenedor--angosto">
        <header class="encabezado revelar"><p class="antetitulo">Preguntas frecuentes</p><h2>Resolvemos tus dudas</h2></header>
        <div class="faq">
          ${r.faq.map((f, i) => `<details class="revelar"${i === 0 ? " open" : ""}><summary>${esc(f.p)}${icono("plus")}</summary><p>${esc(f.r)}</p></details>`).join("")}
        </div>
      </div>
    </section>`;

const bloqueCta = (r, tipo) => `
    <section class="cta-banda">
      <div class="contenedor cta-banda__in revelar">
        <div><h2>¿Listo para empezar?</h2><p>Escríbenos y te respondemos en minutos.</p></div>
        <a class="boton boton--claro" href="${waLink(r, tipo)}" target="_blank" rel="noopener">${icono("message-circle")} ${esc(r.cta)}</a>
      </div>
    </section>`;

function bloqueHorarioContacto(r, tipo) {
  return `
          <ul class="datos">
            <li>${icono("map-pin")}<span><b>Dirección</b>${esc(r.direccion)}</span></li>
            <li>${icono("phone")}<span><b>Teléfono</b>${TELEFONO_DEMO}</span></li>
            <li>${icono("mail")}<span><b>Correo</b>${CORREO_DEMO}</span></li>
          </ul>
          <div class="horario">
            <h3>${icono("clock")} Horario</h3>
            <dl>${r.horario.map(([d, h]) => `<div><dt>${esc(d)}</dt><dd>${esc(h)}</dd></div>`).join("")}</dl>
          </div>
          <a class="boton" href="${waLink(r, tipo)}" target="_blank" rel="noopener">${icono("message-circle")} Escríbenos por WhatsApp</a>`;
}

const mapa = (r) =>
  `<div class="mapa"><iframe title="Mapa de ${esc(r.ciudad)}" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(r.ciudad + ", Honduras")}&output=embed"></iframe></div>`;

// ---------- documento ----------

function documento(r, tipo, { titulo, pagina, cuerpo, nav, estiloHero = r.estilo.hero }) {
  const descripcion = `${r.nombre}: ${r.eslogan}. Plantilla de sitio web ${tipo} para ${r.rubro}.`;
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descripcion)}" />
  <meta name="robots" content="noindex" />
  <link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${r.colores.primario}"/></svg>`)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${fuentesUrl(r)}" />
  <link rel="stylesheet" href="../_base/plantilla.css" />
  <style>${variables(r)}</style>
</head>
<body class="tipo-${tipo === "Profesional" ? "pro" : "basica"} hero-${estiloHero} pagina-${pagina}">
  ${tipo === "Profesional" ? `<div class="topbar"><div class="contenedor topbar__in"><span>${icono("clock")} ${esc(r.horario[0][0])}: ${esc(r.horario[0][1])}</span><span>${icono("phone")} ${TELEFONO_DEMO}</span></div></div>` : ""}
  <header class="cabecera">
    <div class="contenedor cabecera__in">
      <a class="logo" href="${tipo === "Profesional" ? "index.html" : "#inicio"}">${logo(r)}</a>
      <button class="menu-boton" type="button" aria-label="Abrir menú" aria-expanded="false">${icono("menu")}</button>
      <nav class="nav">
        ${nav.map(([href, texto, activo]) => `<a href="${href}"${activo ? ' class="activo" aria-current="page"' : ""}>${esc(texto)}</a>`).join("")}
        <a class="boton boton--chico" href="${waLink(r, tipo)}" target="_blank" rel="noopener">${esc(r.cta)}</a>
      </nav>
    </div>
  </header>
  <main>${cuerpo}
  </main>
  <footer class="pie">
    <div class="contenedor pie__in">
      <div class="pie__marca"><a class="logo logo--claro" href="${tipo === "Profesional" ? "index.html" : "#inicio"}">${logo(r)}</a><p>${esc(r.eslogan)}.</p></div>
      ${tipo === "Profesional" ? `<div><h4>Páginas</h4>${nav.map(([href, texto]) => `<a href="${href}">${esc(texto)}</a>`).join("")}</div>` : ""}
      <div><h4>Contacto</h4><span>${TELEFONO_DEMO}</span><span>${CORREO_DEMO}</span><span>${esc(r.ciudad)}, Honduras</span></div>
      <div><h4>Síguenos</h4><span class="pie__redes"><a href="#" aria-label="Facebook">${icono("facebook")}</a><a href="#" aria-label="Instagram">${icono("instagram")}</a><a href="#" aria-label="WhatsApp">${icono("message-circle")}</a></span></div>
    </div>
    <div class="contenedor pie__legal"><span>© 2026 ${esc(r.nombre)}. Todos los derechos reservados.</span></div>
  </footer>
  <a class="wa-flotante" href="${waLink(r, tipo)}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${icono("message-circle")}</a>
  <a class="aviso-demo" href="https://www.adriancaballero.studio/plantillas" target="_top">Plantilla de demostración · <b>Adrian Caballero Studio</b></a>
  <script src="../_base/plantilla.js" defer></script>
</body>
</html>
`;
}

function hero(r, tipo, { conCifras = false, chips = true } = {}) {
  return `
    <section class="hero" id="inicio">
      <div class="contenedor hero__in">
        <div class="hero__texto">
          <p class="antetitulo">${esc(r.eslogan)}</p>
          <h1>${esc(r.heroTitulo)}</h1>
          <p class="hero__bajada">${esc(r.heroTexto)}</p>
          <div class="hero__botones">
            <a class="boton" href="${waLink(r, tipo)}" target="_blank" rel="noopener">${icono("message-circle")} ${esc(r.cta)}</a>
            <a class="boton boton--contorno" href="${tipo === "Profesional" ? "servicios.html" : "#servicios"}">${esc(r.ctaSecundario)}</a>
          </div>
          ${conCifras ? `<div class="hero__cifras">${r.cifras.slice(0, 3).map((c) => `<div><b>${esc(c.n)}</b><span>${esc(c.t)}</span></div>`).join("")}</div>` : ""}
        </div>
        <div class="hero__visual">${arte(r, { chips })}</div>
      </div>
    </section>`;
}

const cabeceraPagina = (titulo, texto, antetitulo) => `
    <section class="pagina-hero">
      <div class="contenedor">
        <p class="antetitulo">${esc(antetitulo)}</p>
        <h1>${esc(titulo)}</h1>
        <p>${esc(texto)}</p>
      </div>
    </section>`;

// ---------- Básica: una sola página ----------

function basica(r) {
  const tipo = "Básica";
  const nav = [["#servicios", r.itemsTitulo.split(" ")[0] === "Nuestro" ? "Menú" : r.itemsTitulo.split(" ")[0]], ["#nosotros", "Nosotros"], ["#testimonios", "Opiniones"], ["#contacto", "Contacto"]];
  const cuerpo = `${hero(r, tipo, { chips: false })}${bloqueDestacados(r)}
    <section class="seccion" id="servicios">
      <div class="contenedor">
        <header class="encabezado revelar"><p class="antetitulo">${esc(r.itemsTitulo)}</p><h2>${esc(r.itemsIntro)}</h2></header>
        <div class="items">${r.items.map((it) => tarjetaItem(it, r, tipo)).join("")}
        </div>
      </div>
    </section>
    <section class="seccion seccion--suave" id="nosotros">
      <div class="contenedor dos-columnas">
        <div class="revelar">${arte(r, { icono: r.items[1].icono, chips: false, clase: "arte--cuadrado" })}</div>
        <div class="revelar">
          <p class="antetitulo">Nosotros</p>
          <h2>${esc(r.nosotros.titulo)}</h2>
          ${r.nosotros.texto.map((t) => `<p>${esc(t)}</p>`).join("")}
          <ul class="valores">${r.nosotros.valores.map((v) => `<li>${icono("check")}<span><b>${esc(v.titulo)}.</b> ${esc(v.texto)}</span></li>`).join("")}</ul>
        </div>
      </div>
    </section>${bloquePasos(r)}
    <div id="testimonios">${bloqueTestimonios(r)}</div>
    <section class="seccion" id="contacto">
      <div class="contenedor dos-columnas dos-columnas--contacto">
        <div class="revelar">
          <p class="antetitulo">Contacto</p>
          <h2>Visítanos o escríbenos</h2>${bloqueHorarioContacto(r, tipo)}
        </div>
        <div class="revelar">${mapa(r)}</div>
      </div>
    </section>`;
  // La Básica usa la portada contraria a la Profesional (clara si la otra es
  // oscura y al revés), para que las dos versiones se distingan a simple vista.
  const estiloHero = r.estilo.hero === "oscuro" ? "dividido" : "oscuro";
  return { "index.html": documento(r, tipo, { titulo: `${r.nombre} | ${r.eslogan}`, pagina: "inicio", cuerpo, nav, estiloHero }) };
}

// ---------- Profesional: varias páginas ----------

function profesional(r) {
  const tipo = "Profesional";
  const paginas = [
    ["index.html", "Inicio"],
    ["servicios.html", r.slug === "restaurante" ? "Menú" : r.slug === "tienda-en-linea" ? "Catálogo" : r.slug === "abogados" ? "Áreas de práctica" : r.slug === "escuela" ? "Programas" : "Servicios"],
    ["nosotros.html", "Nosotros"],
    ["contacto.html", "Contacto"],
  ];
  const nav = (actual) => paginas.map(([href, texto]) => [href, texto, href === actual]);

  const inicio = `${hero(r, tipo, { conCifras: true })}${bloqueDestacados(r)}
    <section class="seccion">
      <div class="contenedor">
        <header class="encabezado encabezado--fila revelar"><div><p class="antetitulo">${esc(r.itemsTitulo)}</p><h2>${esc(r.itemsIntro)}</h2></div><a class="boton boton--contorno" href="servicios.html">Ver todo ${icono("arrow-right")}</a></header>
        <div class="items">${r.items.slice(0, 3).map((it) => tarjetaItem(it, r, tipo)).join("")}
        </div>
      </div>
    </section>
    <section class="seccion seccion--oscura">
      <div class="contenedor dos-columnas">
        <div class="revelar">
          <p class="antetitulo">Nosotros</p>
          <h2>${esc(r.nosotros.titulo)}</h2>
          <p>${esc(r.nosotros.texto[0])}</p>
          <a class="boton boton--claro" href="nosotros.html">Conócenos ${icono("arrow-right")}</a>
        </div>
        <div class="revelar">${bloqueCifrasMini(r)}</div>
      </div>
    </section>${bloqueTestimonios(r)}${bloqueCta(r, tipo)}`;

  const servicios = `${cabeceraPagina(r.itemsTitulo, r.itemsIntro, r.nombre)}
    <section class="seccion">
      <div class="contenedor">
        <div class="items">${r.items.map((it) => tarjetaItem(it, r, tipo)).join("")}
        </div>
      </div>
    </section>${bloqueDestacados(r)}${bloquePasos(r)}${bloqueFaq(r)}${bloqueCta(r, tipo)}`;

  const nosotros = `${cabeceraPagina(r.nosotros.titulo, r.eslogan + ".", "Nosotros")}
    <section class="seccion">
      <div class="contenedor dos-columnas">
        <div class="revelar">${arte(r, { icono: r.items[0].icono, chips: false, clase: "arte--cuadrado" })}</div>
        <div class="revelar">
          <p class="antetitulo">Nuestra historia</p>
          <h2>${esc(r.nombre)}</h2>
          ${r.nosotros.texto.map((t) => `<p>${esc(t)}</p>`).join("")}
        </div>
      </div>
    </section>
    <section class="seccion seccion--suave">
      <div class="contenedor">
        <header class="encabezado revelar"><p class="antetitulo">Nuestros valores</p><h2>Lo que nos define</h2></header>
        <div class="valores-grid">${r.nosotros.valores.map((v, i) => `<div class="valor revelar"><span class="valor__n">0${i + 1}</span><h3>${esc(v.titulo)}</h3><p>${esc(v.texto)}</p></div>`).join("")}</div>
      </div>
    </section>${bloqueCifras(r)}
    <section class="seccion">
      <div class="contenedor">
        <header class="encabezado revelar"><p class="antetitulo">Galería</p><h2>Conoce nuestro trabajo</h2></header>
        <div class="galeria">${r.items.map((it, i) => `<div class="revelar">${arte(r, { icono: it.icono, chips: false, clase: `arte--tile arte--tono${i % 3}` })}</div>`).join("")}</div>
      </div>
    </section>${bloqueTestimonios(r)}${bloqueCta(r, tipo)}`;

  const contacto = `${cabeceraPagina("Hablemos", "Escríbenos, llámanos o visítanos. Te respondemos el mismo día.", "Contacto")}
    <section class="seccion">
      <div class="contenedor dos-columnas dos-columnas--contacto">
        <form class="formulario revelar" data-wa="${WHATSAPP}" data-plantilla="${esc(`${r.nombre} (${r.rubro}, ${tipo})`)}">
          <h2>Envíanos un mensaje</h2>
          <label>Nombre<input name="nombre" required autocomplete="name" placeholder="Tu nombre" /></label>
          <label>Teléfono<input name="telefono" type="tel" autocomplete="tel" placeholder="+504" /></label>
          <label>¿En qué te ayudamos?
            <select name="interes">${r.items.map((it) => `<option>${esc(it.titulo)}</option>`).join("")}<option>Otro</option></select>
          </label>
          <label>Mensaje<textarea name="mensaje" rows="4" placeholder="Cuéntanos un poco más"></textarea></label>
          <button class="boton" type="submit">${icono("send")} Enviar por WhatsApp</button>
        </form>
        <div class="revelar">${bloqueHorarioContacto(r, tipo)}</div>
      </div>
    </section>
    <section class="seccion seccion--sin-arriba"><div class="contenedor revelar">${mapa(r)}</div></section>${bloqueFaq(r)}`;

  const titulo = (p) => `${p} | ${r.nombre}`;
  return {
    "index.html": documento(r, tipo, { titulo: `${r.nombre} | ${r.eslogan}`, pagina: "inicio", cuerpo: inicio, nav: nav("index.html") }),
    "servicios.html": documento(r, tipo, { titulo: titulo(paginas[1][1]), pagina: "servicios", cuerpo: servicios, nav: nav("servicios.html") }),
    "nosotros.html": documento(r, tipo, { titulo: titulo("Nosotros"), pagina: "nosotros", cuerpo: nosotros, nav: nav("nosotros.html") }),
    "contacto.html": documento(r, tipo, { titulo: titulo("Contacto"), pagina: "contacto", cuerpo: contacto, nav: nav("contacto.html") }),
  };
}

function bloqueCifrasMini(r) {
  return `<div class="cifras-mini">${r.cifras.map((c) => `<div><b>${esc(c.n)}</b><span>${esc(c.t)}</span></div>`).join("")}</div>`;
}

// ---------- escritura ----------

const CIUDADES = ["San Pedro Sula", "Tegucigalpa", "La Ceiba", "San Pedro Sula", "Tegucigalpa"];
const DIRECCIONES = ["Barrio Los Andes, 8 calle", "Col. Palmira, Avenida República de Chile", "Barrio La Isla, Avenida 14 de Julio", "Col. Trejo, 7 calle", "Col. Lomas del Guijarro, calle principal"];

const indice = [];
for (const [i, r] of RUBROS.entries()) {
  r.ciudad ??= CIUDADES[i % CIUDADES.length];
  r.direccion ??= `${DIRECCIONES[i % DIRECCIONES.length]}, ${r.ciudad}`;
  for (const [tipo, archivos] of [
    ["basica", basica(r)],
    ["profesional", profesional(r)],
  ]) {
    const slug = `${r.slug}-${tipo}`;
    const dir = path.join(DEMOS, slug);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    for (const [nombre, html] of Object.entries(archivos)) fs.writeFileSync(path.join(dir, nombre), html);
    indice.push({
      slug,
      nombre: r.nombre,
      rubro: r.rubro,
      tipo,
      descripcion:
        tipo === "basica"
          ? `${r.eslogan}. Todo en una página: ${r.itemsTitulo.toLowerCase()}, nosotros, opiniones y contacto.`
          : `${r.eslogan}. Sitio completo con páginas, formulario de contacto, preguntas frecuentes y galería.`,
      paginas: Object.keys(archivos).map((a) => ({ "index.html": "Inicio", "servicios.html": profesionalNombre(r), "nosotros.html": "Nosotros", "contacto.html": "Contacto" })[a]),
      color: r.colores.primario,
    });
  }
}

function profesionalNombre(r) {
  return { restaurante: "Menú", "tienda-en-linea": "Catálogo", abogados: "Áreas de práctica", escuela: "Programas" }[r.slug] ?? "Servicios";
}

fs.writeFileSync(path.join(RAIZ, "src/lib/data/plantillas.generated.json"), JSON.stringify(indice, null, 2) + "\n");
console.log(`Listo: ${indice.length} plantillas en public/demos/`);
