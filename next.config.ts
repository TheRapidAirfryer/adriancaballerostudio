import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Calendarios de publicaciones para clientes: cada mes es un HTML estático en
  // public/calendarios/<cliente>/<mes>/index.html, servido en /calendarios/<cliente>/<mes>.
  async rewrites() {
    return [
      // Plantillas de sitio web (biblioteca por rubro): cada una es un sitio
      // estático en public/demos/<slug>/, con index.html y, si es multipágina,
      // sus otras páginas .html. Ver src/lib/data/plantillas.ts.
      {
        source: "/demos/:slug",
        destination: "/demos/:slug/index.html",
      },
      {
        source: "/calendarios/:cliente/:mes",
        destination: "/calendarios/:cliente/:mes/index.html",
      },
    ];
  },
  async headers() {
    return [
      {
        // Todo el sitio menos las plantillas de /demos, que se muestran dentro
        // de un iframe en /plantillas/<slug> y necesitan SAMEORIGIN en vez de DENY.
        source: "/((?!demos/).*)",
        headers: securityHeaders,
      },
      {
        source: "/demos/:path*",
        headers: securityHeaders.map((h) =>
          h.key === "X-Frame-Options" ? { ...h, value: "SAMEORIGIN" } : h
        ),
      },
    ];
  },
};

export default nextConfig;
