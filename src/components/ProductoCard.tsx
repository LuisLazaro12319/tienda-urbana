"use client";

import Link from "next/link";
import Image from "next/image";
import { useTienda } from "@/context/TiendaContext";
import { PrendaPlaceholder } from "@/components/PrendaPlaceholder";
import { CintaAgotado } from "@/components/CintaAgotado";
import { CintaOferta } from "@/components/CintaOferta";
import { precio } from "@/lib/formato";
import { BASE_PATH } from "@/lib/config";
import type { Producto } from "@/lib/types";

export function ProductoCard({
  producto,
  onSelect,
}: {
  producto: Producto;
  onSelect?: (producto: Producto) => void;
}) {
  const { precioDe } = useTienda();
  const valor = precioDe(producto);

  const contenido = (
    <>
      <div className="relative aspect-[4/5] overflow-hidden">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
          {producto.foto ? (
            <Image
              src={`${BASE_PATH}/prod/${producto.slug}.jpg`}
              alt={producto.nombre}
              width={640}
              height={800}
              className="h-full w-full object-cover"
            />
          ) : (
            <PrendaPlaceholder
              categoria={producto.categoria}
              hex={producto.colores[0].hex}
              nombre={producto.nombre}
            />
          )}
        </div>
        {producto.sinStock && <CintaAgotado />}
        {producto.oferta && !producto.sinStock && <CintaOferta />}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-3.5">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground">
          {producto.nombre}
        </h3>

        {producto.descripcion && (
          <p className="line-clamp-1 text-xs text-tenue">
            {producto.descripcion}
          </p>
        )}

        <div className="mt-auto space-y-2 pt-1.5">
          <p className="text-base font-bold text-acento">{precio(valor)}</p>

          {producto.talles.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 text-[10px]">
              <span className="mr-0.5 text-tenue">Talles:</span>
              {producto.talles.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-borde bg-background px-1.5 py-0.5 font-semibold text-foreground/90"
                >
                  {t}
                </span>
              ))}
              {producto.talles.length > 4 && (
                <span className="rounded-md border border-dashed border-borde px-1.5 py-0.5 font-semibold text-tenue">
                  +{producto.talles.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(producto)}
        className="group flex flex-col overflow-hidden rounded-xl border border-borde bg-superficie text-left transition-colors hover:border-acento/60"
      >
        {contenido}
      </button>
    );
  }

  return (
    <Link
      href="/#catalogo"
      className="group flex flex-col overflow-hidden rounded-xl border border-borde bg-superficie transition-colors hover:border-acento/60"
    >
      {contenido}
    </Link>
  );
}
