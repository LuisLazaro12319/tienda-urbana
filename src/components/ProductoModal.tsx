"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTienda } from "@/context/TiendaContext";
import { PrendaPlaceholder } from "@/components/PrendaPlaceholder";
import { CintaAgotado } from "@/components/CintaAgotado";
import { CintaOferta } from "@/components/CintaOferta";
import { precio } from "@/lib/formato";
import { linkConsulta } from "@/lib/whatsapp";
import { BASE_PATH, MINIMO_MAYORISTA } from "@/lib/config";
import type { Producto } from "@/lib/types";

export function ProductoModal({
  producto,
  onClose,
}: {
  producto: Producto | null;
  onClose: () => void;
}) {
  const { modo, precioDe, agregar } = useTienda();
  const [talle, setTalle] = useState<string>("");
  const [colorIdx, setColorIdx] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    if (!producto) return;
    setTalle(producto.talles[0] ?? "");
    setColorIdx(0);
    setCantidad(modo === "mayorista" ? MINIMO_MAYORISTA : 1);
    setAgregado(false);
  }, [producto, modo]);

  useEffect(() => {
    if (!producto) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [producto, onClose]);

  if (!producto) return null;

  const color = producto.colores[colorIdx] ?? producto.colores[0];
  const unitario = precioDe(producto);
  const fotoPrincipal = color?.foto
    ? `${BASE_PATH}/prod/${color.foto}`
    : producto.foto
      ? `${BASE_PATH}/prod/${producto.slug}.jpg`
      : null;

  function handleAgregar() {
    if (!producto || !talle || producto.sinStock) return;
    agregar({ slug: producto.slug, talle, color: color.nombre, cantidad });
    setAgregado(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${producto.nombre}`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-borde bg-background text-foreground shadow-2xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid sm:grid-cols-12">
          {/* Imagen */}
          <div className="relative bg-superficie sm:col-span-5">
            {producto.sinStock && <CintaAgotado />}
            {producto.oferta && !producto.sinStock && <CintaOferta />}
            <div className="aspect-[4/4] sm:aspect-auto sm:h-full">
              {fotoPrincipal ? (
                <Image
                  src={fotoPrincipal}
                  alt={`${producto.nombre} — ${color.nombre}`}
                  width={640}
                  height={800}
                  className="h-full w-full object-cover"
                />
              ) : (
                <PrendaPlaceholder
                  categoria={producto.categoria}
                  hex={color.hex}
                  nombre={producto.nombre}
                />
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center border border-borde bg-background/90 text-sm font-bold text-foreground sm:hidden"
            >
              ✕
            </button>
          </div>

          {/* Detalles de la prenda */}
          <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-acento">
                    {producto.categoria}
                  </p>
                  <h2 className="titulo-display mt-1 text-2xl sm:text-3xl">{producto.nombre}</h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar detalle"
                  className="hidden h-9 w-9 shrink-0 items-center justify-center border border-borde bg-superficie text-sm font-bold text-tenue transition-colors hover:border-acento hover:text-foreground sm:flex"
                >
                  ✕
                </button>
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-bold text-acento sm:text-3xl">
                  {precio(unitario)}
                </span>
                {modo === "mayorista" && (
                  <>
                    <s className="text-sm text-tenue">{precio(producto.precioMinorista)}</s>
                    <span className="text-xs text-tenue">c/u por mayor</span>
                  </>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-tenue">{producto.descripcion}</p>
              {producto.detalle && (
                <p className="mt-2 border-l-2 border-acento/60 pl-3 text-xs text-tenue">
                  {producto.detalle}
                </p>
              )}

              {producto.sinStock ? (
                <div className="mt-5 border border-borde bg-superficie p-4">
                  <p className="text-sm font-semibold">Sin stock por el momento</p>
                  <a
                    href={linkConsulta(producto, modo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex border border-borde px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-acento"
                  >
                    Consultar por WhatsApp
                  </a>
                </div>
              ) : (
                <>
                  {/* Color */}
                  <div className="mt-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider">
                      Color: <span className="text-tenue">{color.nombre}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {producto.colores.map((c, idx) => (
                        <button
                          key={c.nombre}
                          type="button"
                          onClick={() => setColorIdx(idx)}
                          aria-label={c.nombre}
                          aria-pressed={colorIdx === idx}
                          className={`h-8 w-8 border-2 transition-transform ${
                            colorIdx === idx
                              ? "scale-105 border-acento ring-1 ring-acento"
                              : "border-borde hover:border-tenue"
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Talle */}
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider">Talle</p>
                    <div className="flex flex-wrap gap-2">
                      {producto.talles.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTalle(t)}
                          aria-pressed={talle === t}
                          className={`min-w-11 border px-3 py-1.5 text-xs font-bold transition-colors ${
                            talle === t
                              ? "border-acento bg-acento text-black"
                              : "border-borde bg-superficie text-tenue hover:border-tenue hover:text-foreground"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cantidad */}
                  <div className="mt-4 flex items-center gap-4">
                    <span className="text-xs font-semibold uppercase tracking-wider">Cantidad</span>
                    <div className="inline-flex items-center border border-borde bg-superficie">
                      <button
                        type="button"
                        onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                        className="px-3.5 py-1.5 text-base text-tenue hover:text-foreground"
                        aria-label="Restar uno"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-sm font-bold tabular-nums">
                        {cantidad}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCantidad((c) => c + 1)}
                        className="px-3.5 py-1.5 text-base text-tenue hover:text-foreground"
                        aria-label="Sumar uno"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {!producto.sinStock && (
              <div className="sticky bottom-0 mt-6 flex flex-col gap-2 border-t border-borde bg-background pt-4">
                <button
                  type="button"
                  onClick={handleAgregar}
                  disabled={!talle}
                  className="w-full bg-acento px-6 py-3.5 text-sm font-black uppercase tracking-wider text-black transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {talle ? `Agregar al carrito — ${precio(unitario * cantidad)}` : "Elegí un talle"}
                </button>
                {agregado && (
                  <Link
                    href="/carrito"
                    onClick={onClose}
                    className="w-full border border-acento bg-superficie px-6 py-3 text-center text-xs font-bold uppercase tracking-wider text-acento transition-colors hover:bg-acento hover:text-black"
                  >
                    ✓ Agregado · Ver mi carrito →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
