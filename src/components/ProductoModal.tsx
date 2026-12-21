"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTienda } from "@/context/TiendaContext";
import { buscarMedidaDeTalle } from "@/data/medidasTalles";
import { PrendaPlaceholder } from "@/components/PrendaPlaceholder";
import { CintaAgotado } from "@/components/CintaAgotado";
import { CintaOferta } from "@/components/CintaOferta";
import { precio } from "@/lib/formato";
import { linkConsulta } from "@/lib/whatsapp";
import { BASE_PATH } from "@/lib/config";
import type { Producto } from "@/lib/types";

export function ProductoModal({
  producto,
  onClose,
}: {
  producto: Producto | null;
  onClose: () => void;
}) {
  const { precioDe, agregar, abrirCarrito, medidasTalles } = useTienda();
  const [talle, setTalle] = useState<string>("");
  const [colorIdx, setColorIdx] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const medidaActual = producto
    ? buscarMedidaDeTalle(medidasTalles, producto.categoria, talle)
    : undefined;

  useEffect(() => {
    if (!producto) return;
    setTalle(producto.talles[0] ?? "");
    setColorIdx(0);
    setCantidad(1);
    setAgregado(false);
  }, [producto]);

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

  if (!producto || typeof document === "undefined") return null;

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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${producto.nombre}`}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex h-[100dvh] w-full max-w-3xl flex-col overflow-hidden bg-background text-foreground shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-xl sm:border sm:border-borde"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera móvil fija con botón X bien visible */}
        <div className="flex shrink-0 items-center justify-between border-b border-borde bg-superficie px-4 py-3 sm:hidden">
          <span className="truncate text-xs font-bold uppercase tracking-wider text-acento">
            {producto.categoria} · {producto.nombre}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-acento/60 bg-background text-base font-bold text-acento"
          >
            ✕
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid sm:grid-cols-12">
            {/* Imagen */}
            <div className="relative bg-superficie sm:col-span-5">
              {producto.sinStock && <CintaAgotado />}
              {producto.oferta && !producto.sinStock && <CintaOferta />}
              <div className="aspect-[4/3] sm:aspect-auto sm:h-full">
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
            </div>

            {/* Detalles de la prenda */}
            <div className="p-5 sm:col-span-7 sm:p-6">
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
                <span className="text-xs text-tenue">c/u por mayor</span>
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
                    href={linkConsulta(producto, "mayorista")}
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
                    {medidaActual && (
                      <div className="mt-2.5 inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-acento/30 bg-superficie px-3 py-1.5 text-xs">
                        <span className="font-bold text-acento">
                          Talle {talle} (Eq. {medidaActual.equivalencia}):
                        </span>
                        <span className="text-foreground/90">{medidaActual.medida}</span>
                      </div>
                    )}
                  </div>

                  {/* Cantidad */}
                  <div className="mt-4 flex items-center gap-4 pb-2">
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
          </div>
        </div>

        {/* Pie fijo siempre visible arriba de la barra móvil */}
        {!producto.sinStock && (
          <div className="shrink-0 border-t border-borde bg-superficie px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleAgregar}
                disabled={!talle}
                className="w-full bg-acento px-6 py-3.5 text-sm font-black uppercase tracking-wider text-black transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {talle ? `Agregar al carrito — ${precio(unitario * cantidad)}` : "Elegí un talle"}
              </button>
              {agregado && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    abrirCarrito();
                  }}
                  className="w-full border border-acento bg-background px-6 py-3 text-center text-xs font-bold uppercase tracking-wider text-acento transition-colors hover:bg-acento hover:text-black"
                >
                  ✓ Agregado · Abrir carrito →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
