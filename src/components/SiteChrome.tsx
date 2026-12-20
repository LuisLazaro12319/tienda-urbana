"use client";

import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BotonWhatsApp } from "@/components/BotonWhatsApp";
import { CarritoDrawer } from "@/components/CarritoDrawer";
import { NieveCanvas } from "@/components/NieveCanvas";
import { useTienda } from "@/context/TiendaContext";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const esPanel = pathname?.startsWith("/admin");
  const { unidades, listo, abrirCarrito, cerrarCarrito, nieveActiva } = useTienda();

  if (esPanel) {
    return <main className="flex-1">{children}</main>;
  }

  function irInicio() {
    cerrarCarrito();
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  }

  function irCatalogo() {
    cerrarCarrito();
    if (pathname === "/") {
      const el = document.getElementById("catalogo");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    router.push("/#catalogo");
  }

  return (
    <>
      <NieveCanvas enabled={listo && nieveActiva} />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <BotonWhatsApp />
      <CarritoDrawer />

      {/* Barra de navegación inferior fija en móvil */}
      <nav
        aria-label="Navegación móvil"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-borde bg-background/95 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          <button
            type="button"
            onClick={irInicio}
            className="flex flex-col items-center justify-center py-1 text-[11px] font-bold text-acento active:scale-95"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
            </svg>
            <span className="mt-0.5">Inicio</span>
          </button>

          <button
            type="button"
            onClick={irCatalogo}
            className="flex flex-col items-center justify-center py-1 text-[11px] font-bold text-tenue hover:text-foreground active:scale-95"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
            <span className="mt-0.5">Catálogo</span>
          </button>

          <button
            type="button"
            onClick={() => {
              cerrarCarrito();
              router.push("/admin");
            }}
            className="flex flex-col items-center justify-center py-1 text-[11px] font-bold text-tenue hover:text-foreground active:scale-95"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
            <span className="mt-0.5">Panel</span>
          </button>

          <button
            type="button"
            onClick={abrirCarrito}
            className="flex flex-col items-center justify-center py-1 text-[11px] font-bold text-foreground active:scale-95"
          >
            <div className="relative">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
              </svg>
              {listo && unidades > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-acento px-1 text-[10px] font-black text-black">
                  {unidades}
                </span>
              )}
            </div>
            <span className="mt-0.5">Carrito</span>
          </button>
        </div>
      </nav>
    </>
  );
}
