/**
 * Biblioteca de plantillas de sitio web por rubro.
 *
 * Cada plantilla es un sitio estático en public/demos/<slug>/ (index.html y,
 * si es Profesional, sus demás páginas), servido en /demos/<slug>/. La
 * galería vive en /plantillas y la vista previa en /plantillas/<slug>.
 * La miniatura de cada tarjeta es public/demos/_capturas/<slug>.jpg.
 */

export type TipoPlantilla = "basica" | "profesional";

export type Plantilla = {
  slug: string;
  nombre: string;
  rubro: string;
  tipo: TipoPlantilla;
  descripcion: string;
  /** Páginas incluidas, para mostrarlas en la tarjeta. */
  paginas: string[];
};

export const TIPOS: Record<TipoPlantilla, { nombre: string; detalle: string }> = {
  basica: { nombre: "Básica", detalle: "Una sola página con todo lo esencial" },
  profesional: { nombre: "Profesional", detalle: "Sitio de varias páginas" },
};

export const plantillas: Plantilla[] = [];

export function getPlantilla(slug: string) {
  return plantillas.find((p) => p.slug === slug);
}

export function getRubros() {
  return Array.from(new Set(plantillas.map((p) => p.rubro))).sort((a, b) => a.localeCompare(b, "es"));
}
