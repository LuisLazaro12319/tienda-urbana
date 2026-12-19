"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORIAS } from "@/data/productos";
import { ProductoCard } from "@/components/ProductoCard";
import { ProductoModal } from "@/components/ProductoModal";
import type { Categoria, Producto } from "@/lib/types";

type Filtro = Categoria | "todos" | "ofertas";

export function Catalogo({ productos }: { productos: Producto[] }) {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [productoActivo, setProductoActivo] = useState<Producto | null>(null);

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
