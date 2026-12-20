"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CATEGORIAS } from "@/data/productos";
import { ProductoCard } from "@/components/ProductoCard";
import { ProductoModal } from "@/components/ProductoModal";
import type { Categoria, Producto } from "@/lib/types";

type Filtro = Categoria | "todos" | "ofertas";

export function Catalogo({ productos }: { productos: Producto[] }) {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [buscadorMovilAbierto, setBuscadorMovilAbierto] = useState(false);
  const [categoriasModalAbierto, setCategoriasModalAbierto] = useState(false);
  const [productoActivo, setProductoActivo] = useState<Producto | null>(null);
  const inputMovilRef = useRef<HTMLInputElement>(null);

  const hayOfertas = useMemo(() => productos.some((p) => p.oferta), [productos]);

  const categorias = useMemo(
    () => CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.id)),
    [productos],
  );

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const ver = new URLSearchParams(window.location.search).get("ver");
    if (ver === "ofertas") setFiltro("ofertas");

    const onFiltrarOfertas = () => {
      setBusqueda("");
      setFiltro("ofertas");
    };
    window.addEventListener("tienda:filtrar-ofertas", onFiltrarOfertas);
    return () => window.removeEventListener("tienda:filtrar-ofertas", onFiltrarOfertas);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      if (filtro === "ofertas" && !p.oferta) return false;
      if (filtro !== "todos" && filtro !== "ofertas" && p.categoria !== filtro) return false;
      if (
        q &&
        !p.nombre.toLowerCase().includes(q) &&
        !p.descripcion.toLowerCase().includes(q) &&
        !(p.detalle ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [productos, filtro, busqueda]);

  return (
    <>
      {/* BARRA MÓVIL: lupa + filtros + categorías deslizantes con el dedo */}
      <div className="mt-5 md:hidden">
        <div className="flex items-center border-b border-borde">
          <div className="flex shrink-0 items-center gap-1 pr-2">
            <button
              type="button"
              onClick={() => {
                setBuscadorMovilAbierto((prev) => {
                  const next = !prev;
                  if (next) setTimeout(() => inputMovilRef.current?.focus(), 60);
                  return next;
                });
              }}
              aria-label="Buscar producto"
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                buscadorMovilAbierto || busqueda
                  ? "text-acento"
                  : "text-foreground hover:text-acento"
              }`}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setCategoriasModalAbierto(true)}
              aria-label="Ver todas las categorías"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:text-acento"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
                <circle cx="9" cy="6" r="1.5" fill="currentColor" />
                <circle cx="15" cy="12" r="1.5" fill="currentColor" />
                <circle cx="11" cy="18" r="1.5" fill="currentColor" />
              </svg>
            </button>
          </div>

          {/* Lista horizontal deslizante de categorías */}
          <div className="flex flex-1 items-center gap-5 overflow-x-auto whitespace-nowrap px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className={`shrink-0 border-b-2 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                filtro === "todos"
                  ? "border-acento text-acento"
                  : "border-transparent text-tenue hover:text-foreground"
              }`}
            >
              VER TODOS
            </button>
            {hayOfertas && (
              <button
                type="button"
                onClick={() => setFiltro("ofertas")}
                className={`shrink-0 border-b-2 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                  filtro === "ofertas"
                    ? "border-acento text-acento"
                    : "border-transparent text-tenue hover:text-foreground"
                }`}
              >
                🔥 OFERTAS
              </button>
            )}
            {categorias.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFiltro(c.id)}
                className={`shrink-0 border-b-2 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                  filtro === c.id
                    ? "border-acento text-acento"
                    : "border-transparent text-tenue hover:text-foreground"
                }`}
              >
                {c.nombre}
              </button>
            ))}
          </div>
        </div>

        {/* Campo de búsqueda desplegable al tocar la lupa */}
        {(buscadorMovilAbierto || busqueda.length > 0) && (
          <div className="relative mt-3">
            <svg
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-tenue"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
              />
            </svg>
            <input
              ref={inputMovilRef}
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto"
              className="w-full rounded-xl border border-borde bg-superficie py-2.5 pr-9 pl-10 text-sm text-foreground placeholder:text-tenue outline-none transition-colors focus:border-acento"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-xs text-tenue hover:text-foreground"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>

      {/* BARRA PC (sin cambios) */}
      <div className="hidden md:block">
        {/* Buscador */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <svg
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-tenue"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
              />
            </svg>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar buzos, remeras, cargos..."
              className="w-full border border-borde bg-superficie py-2.5 pr-9 pl-10 text-sm text-foreground placeholder:text-tenue outline-none transition-colors focus:border-acento"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-xs text-tenue hover:text-foreground"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Categorías */}
        <div className="mt-4 flex flex-wrap gap-2">
          <BotonFiltro activo={filtro === "todos"} onClick={() => setFiltro("todos")}>
            Todos
          </BotonFiltro>
          {hayOfertas && (
            <BotonFiltro activo={filtro === "ofertas"} onClick={() => setFiltro("ofertas")}>
              🔥 Ofertas
            </BotonFiltro>
          )}
          {categorias.map((c) => (
            <BotonFiltro
              key={c.id}
              activo={filtro === c.id}
              onClick={() => setFiltro(c.id)}
            >
              {c.nombre}
            </BotonFiltro>
          ))}
        </div>
      </div>

      {/* Modal listado de categorías para el botón de filtros en móvil */}
      {categoriasModalAbierto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-sm md:hidden"
            onClick={() => setCategoriasModalAbierto(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Categorías"
              className="w-full rounded-t-3xl border-t border-borde bg-superficie p-5 text-foreground shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between border-b border-borde pb-3">
                <h3 className="text-sm font-black uppercase tracking-wider text-foreground">
                  Categorías
                </h3>
                <button
                  type="button"
                  onClick={() => setCategoriasModalAbierto(false)}
                  aria-label="Cerrar categorías"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-acento/50 bg-background text-xs font-bold text-acento"
                >
                  ✕
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFiltro("todos");
                    setCategoriasModalAbierto(false);
                  }}
                  className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wider ${
                    filtro === "todos"
                      ? "bg-acento text-black"
                      : "bg-background text-foreground"
                  }`}
                >
                  Ver todos
                </button>
                {hayOfertas && (
                  <button
                    type="button"
                    onClick={() => {
                      setFiltro("ofertas");
                      setCategoriasModalAbierto(false);
                    }}
                    className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wider ${
                      filtro === "ofertas"
                        ? "bg-acento text-black"
                        : "bg-background text-foreground"
                    }`}
                  >
                    🔥 Ofertas
                  </button>
                )}
                {categorias.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setFiltro(c.id);
                      setCategoriasModalAbierto(false);
                    }}
                    className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wider ${
                      filtro === c.id
                        ? "bg-acento text-black"
                        : "bg-background text-foreground"
                    }`}
                  >
                    {c.nombre}
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Grilla completa de productos */}
      <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {visibles.map((producto) => (
          <ProductoCard
            key={producto.slug}
            producto={producto}
            onSelect={setProductoActivo}
          />
        ))}
      </div>

      {visibles.length === 0 && (
        <div className="mt-12 border border-borde bg-superficie p-8 text-center">
          <p className="text-sm text-tenue">No encontramos prendas con esa búsqueda.</p>
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              setFiltro("todos");
            }}
            className="mt-3 border border-acento px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-acento"
          >
            Ver todo el catálogo
          </button>
        </div>
      )}

      {/* Ventana emergente de producto */}
      <ProductoModal
        producto={productoActivo}
        onClose={() => setProductoActivo(null)}
      />
    </>
  );
}

function BotonFiltro({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`rounded-none border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors sm:text-sm ${
        activo
          ? "border-acento bg-acento text-black"
          : "border-borde text-tenue hover:border-tenue hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
