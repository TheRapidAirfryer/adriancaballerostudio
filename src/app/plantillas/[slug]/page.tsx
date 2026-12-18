import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VistaPrevia } from "@/components/plantillas/VistaPrevia";
import { getPlantilla, plantillas, TIPOS } from "@/lib/data/plantillas";

export function generateStaticParams() {
  return plantillas.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPlantilla(slug);
  if (!p) return {};
  return {
    title: `${p.nombre} · Plantilla ${TIPOS[p.tipo].nombre} para ${p.rubro} | Adrian Caballero Studio`,
    description: p.descripcion,
    alternates: { canonical: `/plantillas/${p.slug}` },
    openGraph: { images: [`/demos/_capturas/${p.slug}.jpg`] },
  };
}

export default async function PlantillaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPlantilla(slug);
  if (!p) notFound();
  return <VistaPrevia plantilla={p} />;
}
