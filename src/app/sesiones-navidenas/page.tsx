import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ChristmasBookingCalendar } from "@/components/booking/ChristmasBookingCalendar";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Sesiones de Fotos Navideñas | Adrian Caballero Studio",
  description: "Consulta la disponibilidad de sesiones de fotos navideñas este diciembre y agenda directo por WhatsApp.",
};

export default function SesionesNavidenasPage() {
  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-16 px-6 py-16 md:py-24">
      <header className="flex items-center">
        <Link href="/" className="flex items-center" aria-label="Adrian Caballero Studio — inicio">
          <Image src="/logo.svg" alt="Adrian Caballero Studio" width={277} height={62} priority className="h-7 w-auto" />
        </Link>
      </header>

      <section className="flex flex-col gap-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-neutral-500">Diciembre 2026</p>
        <h1 className="max-w-xl text-balance text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">
          Sesiones de fotos navideñas.
        </h1>
        <p className="max-w-lg text-balance text-base leading-relaxed text-neutral-600 md:text-lg">
          Elige un día y un horario disponible este diciembre. Sesiones de 1 hora y 30 minutos,
          de 6:00 a.m. a 10:00 p.m.
        </p>
      </section>

      <section>
        <ChristmasBookingCalendar />
      </section>

      <footer className="flex flex-col gap-2 border-t border-black/10 pt-8 text-sm text-neutral-500">
        <p>
          ¿Dudas antes de agendar? Escríbenos a{" "}
          <a href={`mailto:${siteConfig.contact.email}`} className="hover-underline text-black">
            {siteConfig.contact.email}
          </a>
          .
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
