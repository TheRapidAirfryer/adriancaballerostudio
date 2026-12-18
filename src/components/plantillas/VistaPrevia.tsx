"use client";

import Link from "next/link";
import { useState } from "react";
import { TIPOS, type Plantilla } from "@/lib/data/plantillas";
import { siteConfig } from "@/lib/site-config";

type Dispositivo = "escritorio" | "movil";

export function VistaPrevia({ plantilla: p }: { plantilla: Plantilla }) {
  const [dispositivo, setDispositivo] = useState<Dispositivo>("escritorio");
  const src = `/demos/${p.slug}/index.html`;
  const mensaje = encodeURIComponent(
    `Hola Adrián, me interesa la plantilla "${p.nombre}" (${TIPOS[p.tipo].nombre}) para mi negocio.`
  );

  const boton = (d: Dispositivo, texto: string) => (
    <button
      type="button"
      onClick={() => setDispositivo(d)}
      aria-pressed={dispositivo === d}
      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
        dispositivo === d ? "bg-white text-black" : "text-white/70 hover:text-white"
      }`}
    >
      {texto}
    </button>
  );

  return (
    <div className="flex h-dvh flex-col bg-neutral-900">
      <header className="flex items-center gap-3 px-4 py-3 text-white">
        <Link href="/plantillas" className="text-sm text-white/70 hover:text-white" aria-label="Volver a las plantillas">
          ← <span className="hidden sm:inline">Plantillas</span>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{p.nombre}</p>
          <p className="truncate text-xs text-white/50">
            {p.rubro} · {TIPOS[p.tipo].nombre}
          </p>
        </div>
        <div className="hidden rounded-full bg-white/10 p-1 md:flex">
          {boton("escritorio", "Computadora")}
          {boton("movil", "Celular")}
        </div>
        <a
          href={src}
          target="_blank"
          rel="noopener"
          className="hidden text-xs text-white/70 hover:text-white sm:inline"
        >
          Abrir en pantalla completa
        </a>
        <a
          href={`${siteConfig.contact.whatsappLink}?text=${mensaje}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-black transition hover:brightness-95"
        >
          La quiero
        </a>
      </header>
      <div className="flex flex-1 justify-center overflow-hidden md:px-4 md:pb-4">
        <iframe
          key={p.slug}
          src={src}
          title={`Vista previa de ${p.nombre}`}
          className={`h-full bg-white transition-[width] duration-300 md:rounded-xl ${
            dispositivo === "movil" ? "w-full md:my-2 md:max-h-[860px] md:w-[390px] md:rounded-[2rem] md:border-8 md:border-black" : "w-full"
          }`}
        />
      </div>
    </div>
  );
}
