"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/Logo";
import { MARCA, MINIMO_MAYORISTA, WHATSAPP } from "@/lib/config";

const DIAS_HORARIO = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

type SeccionAcordeon = "horario" | "descripcion" | "redes" | null;

export function HeroPerfilMovil() {
  const [verMasAbierto, setVerMasAbierto] = useState(false);
  const [seccionAbierta, setSeccionAbierta] = useState<SeccionAcordeon>("redes");
  const [copiado, setCopiado] = useState(false);

  const toggleSeccion = (sec: Exclude<SeccionAcordeon, null>) => {
    setSeccionAbierta((actual) => (actual === sec ? null : sec));
  };

  const compartir = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: MARCA.nombre,
          text: MARCA.tagline,
          url,
        });
        return;
      } catch {
        // Usuario canceló o no disponible; pasamos al copiado.
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard && url) {
      try {
        await navigator.clipboard.writeText(url);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      } catch {
        // Sin permisos de portapapeles.
      }
    }
  };

  return (
    <section className="md:hidden bg-background text-foreground">
      {/* BANNER SUPERIOR (listo para reemplazar por foto horizontal cuando el cliente la envíe) */}
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#1b170b] via-[#0e0e11] to-[#050506]">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 35%, rgba(245, 197, 66, 0.28), transparent 65%), linear-gradient(to right, rgba(245, 197, 66, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(245, 197, 66, 0.06) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 28px 28px, 28px 28px",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Botones flotantes arriba a la derecha (Compartir + WhatsApp) */}
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={compartir}
            aria-label="Compartir catálogo"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-borde bg-superficie/90 text-foreground shadow-md backdrop-blur-sm transition-colors hover:border-acento hover:text-acento"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
            </svg>
          </button>

          <a
            href={`https://wa.me/${WHATSAPP.mayorista}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar por WhatsApp"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-acento/40 bg-superficie/90 text-acento shadow-md backdrop-blur-sm transition-colors hover:bg-acento hover:text-black"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </a>
        </div>

        {copiado && (
          <div className="absolute left-3 top-3 z-10 rounded-full border border-acento/50 bg-superficie/95 px-3 py-1 text-[11px] font-semibold text-acento shadow">
            Link copiado
          </div>
        )}
      </div>

      {/* TARJETA DE PERFIL SUPERPUESTA */}
      <div className="relative -mt-6 rounded-t-3xl border-t border-borde bg-background px-4 pb-5 pt-3">
        {/* Botón "Ver Más" a la derecha */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setSeccionAbierta("redes");
              setVerMasAbierto(true);
            }}
            className="rounded-xl bg-acento px-3.5 py-1.5 text-xs font-bold text-black shadow transition-transform active:scale-95"
          >
            Ver Más
          </button>
        </div>

        {/* Logo circular centrado superpuesto sobre el borde del banner */}
        <div className="pointer-events-none -mt-16 mb-3 flex justify-center">
          <div className="pointer-events-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-acento bg-superficie shadow-xl ring-4 ring-background">
            <Logo alto={48} />
          </div>
        </div>

        {/* Datos principales de la tienda */}
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-black uppercase tracking-tight text-foreground">
            {MARCA.nombre}
          </h1>

          <p className="text-xs text-tenue">
            {MARCA.direccion} · {MARCA.ubicacion}
          </p>

          <p className="text-xs text-foreground/90">
            <span className="font-bold text-acento">Abierto</span>
            <span className="mx-1.5 text-tenue">·</span>
            <span>9:00 AM - 8:00 PM</span>
          </p>

          <p className="mx-auto max-w-xs pt-1 text-xs leading-relaxed text-tenue">
            {MARCA.tagline} · Mayorista desde {MINIMO_MAYORISTA} prendas
          </p>
        </div>
      </div>

      {/* MODAL "MÁS SOBRE TIENDA" CON ACORDEONES */}
      {verMasAbierto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setVerMasAbierto(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Más sobre ${MARCA.nombre}`}
              className="max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-3xl border border-borde bg-superficie p-5 text-foreground shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Encabezado */}
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-foreground">
                  Más sobre {MARCA.nombre}
                </h2>
                <button
                  type="button"
                  onClick={() => setVerMasAbierto(false)}
                  aria-label="Cerrar información"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-acento/50 bg-background text-sm font-bold text-acento"
                >
                  ✕
                </button>
              </div>

              {/* Tarjeta de estado */}
              <div className="mb-3 rounded-xl border border-borde bg-background px-3.5 py-2.5 text-xs text-foreground/90">
                <span className="font-bold">{MARCA.nombre}</span> está{" "}
                <span className="font-bold text-acento">Abierto</span> · 9:00 AM - 8:00 PM
              </div>

              {/* Acordeón 1: Horario */}
              <div className="border-b border-borde">
                <button
                  type="button"
                  onClick={() => toggleSeccion("horario")}
                  className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold text-foreground"
                >
                  <span className="flex items-center gap-2.5">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="text-acento" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    Horario
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`text-tenue transition-transform ${seccionAbierta === "horario" ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {seccionAbierta === "horario" && (
                  <div className="mb-3 divide-y divide-borde/60 rounded-xl border border-borde bg-background px-3">
                    {DIAS_HORARIO.map((dia) => (
                      <div key={dia} className="flex items-center justify-between py-2 text-xs">
                        <span className="font-medium text-foreground">{dia}</span>
                        <span className="rounded-md bg-acento/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-acento">
                          Abierto
                        </span>
                        <span className="text-tenue">9:00 AM - 8:00 PM</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Acordeón 2: Descripción */}
              <div className="border-b border-borde">
                <button
                  type="button"
                  onClick={() => toggleSeccion("descripcion")}
                  className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold text-foreground"
                >
                  <span className="flex items-center gap-2.5">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="text-acento" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 16v-4M12 8h.01" />
                    </svg>
                    Descripción
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`text-tenue transition-transform ${seccionAbierta === "descripcion" ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {seccionAbierta === "descripcion" && (
                  <div className="mb-3 space-y-1.5 rounded-xl border border-borde bg-background p-3 text-xs leading-relaxed text-tenue">
                    <p>{MARCA.descripcion}</p>
                    <p className="font-semibold text-foreground/90">
                      Compra mayorista a partir de {MINIMO_MAYORISTA} prendas · {MARCA.direccion}.
                    </p>
                  </div>
                )}
              </div>

              {/* Acordeón 3: Redes sociales */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSeccion("redes")}
                  className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold text-foreground"
                >
                  <span className="flex items-center gap-2.5">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="text-acento" aria-hidden="true">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
                    </svg>
                    Redes sociales
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`text-tenue transition-transform ${seccionAbierta === "redes" ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {seccionAbierta === "redes" && (
                  <div className="divide-y divide-borde/60 rounded-xl border border-borde bg-background">
                    <a
                      href={MARCA.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-3 text-xs font-semibold text-foreground transition-colors hover:text-acento"
                    >
                      <span className="flex items-center gap-3">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-acento" aria-hidden="true">
                          <rect width="20" height="20" x="2" y="2" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <path d="M17.5 6.5h.01" />
                        </svg>
                        Instagram
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-tenue" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
                      </svg>
                    </a>

                    <a
                      href={MARCA.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-3 text-xs font-semibold text-foreground transition-colors hover:text-acento"
                    >
                      <span className="flex items-center gap-3">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-acento" aria-hidden="true">
                          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                        </svg>
                        Facebook
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-tenue" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
                      </svg>
                    </a>

                    <a
                      href={`https://wa.me/${WHATSAPP.mayorista}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-3 text-xs font-semibold text-foreground transition-colors hover:text-acento"
                    >
                      <span className="flex items-center gap-3">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-acento" aria-hidden="true">
                          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                        </svg>
                        WhatsApp
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-tenue" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
                      </svg>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
