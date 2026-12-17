import Link from "next/link";
import Image from "next/image";
import { GaleriaPlantillas } from "@/components/plantillas/GaleriaPlantillas";
import { plantillas, getRubros } from "@/lib/data/plantillas";
import { siteConfig } from "@/lib/site-config";

type SearchParams = Promise<{ rubro?: string | string[]; tipo?: string | string[] }>;

export default async function PlantillasPage({ searchParams }: { searchParams: SearchParams }) {
  const { rubro, tipo } = await searchParams;
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-6 py-12 md:py-20">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex items-center" aria-label="Adrian Caballero Studio — inicio">
          <Image src="/logo.svg" alt="Adrian Caballero Studio" width={277} height={62} priority className="h-7 w-auto" />
        </Link>
        <a
          href={siteConfig.contact.whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          Escríbeme
        </a>
      </header>

      <section className="flex flex-col gap-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-neutral-500">Plantillas de sitio web</p>
        <h1 className="max-w-2xl text-balance text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
          Mira cómo se vería la página de tu negocio.
        </h1>
        <p className="max-w-xl text-balance text-base leading-relaxed text-neutral-600 md:text-lg">
          Filtra por tu rubro y por tipo de sitio, y abre cualquier plantilla para verla en vivo. Cada una se
          adapta con tu logo, tus fotos, tus productos y tus colores.
        </p>
      </section>

      <GaleriaPlantillas
        plantillas={plantillas}
        rubros={getRubros()}
        rubroInicial={typeof rubro === "string" ? rubro : undefined}
        tipoInicial={typeof tipo === "string" ? tipo : undefined}
      />

      <footer className="flex flex-col gap-2 border-t border-black/10 pt-8 text-sm text-neutral-500">
        <p>
          ¿No ves tu rubro? Escríbeme por{" "}
          <a href={siteConfig.contact.whatsappLink} target="_blank" rel="noopener noreferrer" className="hover-underline text-black">
            WhatsApp
          </a>{" "}
          y te preparo una propuesta.
        </p>
        <p>
          <Link href="/" className="hover-underline">
            adriancaballero.studio
          </Link>
        </p>
      </footer>
    </div>
  );
}
