"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { TIPOS, type Plantilla, type TipoPlantilla } from "@/lib/data/plantillas";

type Props = {
  plantillas: Plantilla[];
  rubros: string[];
  /** Filtros iniciales desde la URL, ej. /plantillas?rubro=Restaurantes&tipo=basica */
  rubroInicial?: string;
  tipoInicial?: string;
};

const chip = (activo: boolean) =>
  `shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${
    activo ? "border-black bg-black text-white" : "border-black/15 text-neutral-700 hover:border-black/40"
  }`;

export function GaleriaPlantillas({ plantillas, rubros, rubroInicial, tipoInicial }: Props) {
  const [rubro, setRubro] = useState<string>(rubroInicial && rubros.includes(rubroInicial) ? rubroInicial : "todos");
  const [tipo, setTipo] = useState<TipoPlantilla | "todos">(
    tipoInicial === "basica" || tipoInicial === "profesional" ? tipoInicial : "todos"
  );

  // Mantiene la URL al día para poder compartir un link ya filtrado.
  useEffect(() => {
    const q = new URLSearchParams();
    if (rubro !== "todos") q.set("rubro", rubro);
    if (tipo !== "todos") q.set("tipo", tipo);
    const qs = q.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [rubro, tipo]);

  const visibles = useMemo(
    () => plantillas.filter((p) => (rubro === "todos" || p.rubro === rubro) && (tipo === "todos" || p.tipo === tipo)),
    [plantillas, rubro, tipo]
  );

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo de sitio">
          <button type="button" className={chip(tipo === "todos")} onClick={() => setTipo("todos")}>
            Básica y Profesional
          </button>
          {(Object.keys(TIPOS) as TipoPlantilla[]).map((t) => (
            <button key={t} type="button" className={chip(tipo === t)} onClick={() => setTipo(t)} title={TIPOS[t].detalle}>
              {TIPOS[t].nombre}
            </button>
          ))}
        </div>
        <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0" role="group" aria-label="Filtrar por rubro">
          <button type="button" className={chip(rubro === "todos")} onClick={() => setRubro("todos")}>
            Todos los rubros
          </button>
          {rubros.map((r) => (
            <button key={r} type="button" className={chip(rubro === r)} onClick={() => setRubro(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {visibles.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-black/15 p-10 text-center text-neutral-500">
          Todavía no hay plantillas con ese filtro.
        </p>
      ) : (
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((p) => (
            <li key={p.slug}>
              <Link href={`/plantillas/${p.slug}`} className="group flex flex-col gap-4">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/demos/_capturas/${p.slug}.jpg`}
                    alt={`Vista de la plantilla ${p.nombre}`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <span>{p.rubro}</span>
                    <span aria-hidden>·</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-medium ${
                        p.tipo === "profesional" ? "bg-black text-white" : "bg-neutral-200 text-neutral-800"
                      }`}
                    >
                      {TIPOS[p.tipo].nombre}
                    </span>
                  </div>
                  <h2 className="text-lg font-medium">{p.nombre}</h2>
                  <p className="text-sm leading-relaxed text-neutral-600">{p.descripcion}</p>
                  <p className="text-xs text-neutral-500">
                    {p.paginas.length === 1 ? "1 página" : `${p.paginas.length} páginas: ${p.paginas.join(", ")}`}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
