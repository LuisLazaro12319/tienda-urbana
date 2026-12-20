"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/Logo";
import { MARCA, MINIMO_MAYORISTA, TEL_MAYORISTA_VISIBLE, WHATSAPP } from "@/lib/config";

export function HeroPerfilMovil() {
  const [verMasAbierto, setVerMasAbierto] = useState(false);
  const [copiado, setCopiado] = useState(false);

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
        {/* Brillo sutil dorado y grilla geométrica de placeholder */}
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
      <div className="relative -mt-6 rounded-t-3xl border-t border-borde bg-background px-4 pb-6 pt-3">
        {/* Botón "Ver Más" a la derecha */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setVerMasAbierto(true)}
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
            <span>Lun a Sáb 9:00 AM - 8:00 PM</span>
          </p>

          <p className="mx-auto max-w-xs pt-1 text-xs leading-relaxed text-tenue">
            {MARCA.tagline} · Mayorista desde {MINIMO_MAYORISTA} prendas
          </p>

          <div className="pt-3">
            <a
              href="#catalogo"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-acento px-5 text-xs font-black uppercase tracking-wider text-black transition-transform active:scale-95"
            >
              Ver catálogo →
            </a>
          </div>
        </div>
      </div>

      {/* MODAL "MÁS SOBRE TIENDA" */}
      {verMasAbierto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setVerMasAbierto(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Más sobre ${MARCA.nombre}`}
              className="w-full max-w-md rounded-t-3xl border border-borde bg-superficie p-5 text-foreground shadow-2xl sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-borde pb-3">
                <div className="flex items-center gap-2.5">
                  <Logo alto={32} />
                  <div>
                    <p className="text-sm font-black uppercase tracking-wide">{MARCA.nombre}</p>
                    <p className="text-[11px] text-tenue">{MARCA.ubicacion}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVerMasAbierto(false)}
                  aria-label="Cerrar información"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-acento/50 bg-background text-sm font-bold text-acento"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-acento">
                    Sobre nosotros
                  </p>
                  <p className="text-xs leading-relaxed text-tenue">{MARCA.descripcion}</p>
                </div>

                <div className="rounded-xl border border-borde bg-background p-3">
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-acento">
                    Horarios y envíos
                  </p>
                  <p className="text-xs text-foreground">Lunes a Sábado · 9:00 AM - 8:00 PM</p>
                  <p className="mt-1 text-xs text-tenue">
                    {MARCA.direccion} · Compra mayorista desde {MINIMO_MAYORISTA} prendas
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`https://wa.me/${WHATSAPP.mayorista}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 rounded-xl bg-acento py-2.5 text-center text-xs font-black uppercase tracking-wider text-black"
                  >
                    WhatsApp ({TEL_MAYORISTA_VISIBLE})
                  </a>
                  <a
                    href={MARCA.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-borde bg-background px-4 py-2.5 text-xs font-semibold text-foreground"
                  >
                    Instagram
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
