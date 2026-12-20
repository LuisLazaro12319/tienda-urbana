"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTienda } from "@/context/TiendaContext";
import { PrendaPlaceholder } from "@/components/PrendaPlaceholder";
import { precio } from "@/lib/formato";
import { linkPedido } from "@/lib/whatsapp";
import { BASE_PATH, MINIMO_MAYORISTA } from "@/lib/config";

export function CarritoDrawer() {
  const {
    carritoAbierto,
    cerrarCarrito,
    lineas,
    unidades,
    total,
    faltanParaMayorista,
    cumpleMinimo,
    cambiarCantidad,
    quitar,
    vaciar,
  } = useTienda();

  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [entrega, setEntrega] = useState("Envío a domicilio / Expreso");
  useEffect(() => {
    if (!carritoAbierto) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarCarrito();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [carritoAbierto, cerrarCarrito]);

  if (!carritoAbierto) return null;

  const pct = Math.min(100, Math.round((unidades / MINIMO_MAYORISTA) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      onClick={cerrarCarrito}
    >
      <div
        className="flex h-full w-full flex-col border-l border-borde bg-background text-foreground shadow-2xl sm:max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-borde bg-superficie px-5 py-4">
          <div className="flex items-center gap-2.5">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              className="text-acento"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            <div>
              <h2 className="text-base font-black uppercase tracking-wide">Mi Carrito</h2>
              <p className="text-[11px] text-tenue">
                Precio por mayor desde {MINIMO_MAYORISTA} prendas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={cerrarCarrito}
            aria-label="Cerrar carrito"
            className="flex h-9 w-9 items-center justify-center border border-borde bg-background text-sm font-bold text-foreground transition-colors hover:border-acento hover:text-acento"
          >
            ✕
          </button>
        </div>

        {/* Barra de progreso mínimo 10 prendas */}
        {lineas.length > 0 && (
          <div className="border-b border-borde bg-superficie/60 px-5 py-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              {cumpleMinimo ? (
                <span className="text-acento">
                  ✓ ¡Mínimo de {MINIMO_MAYORISTA} prendas alcanzado!
                </span>
              ) : (
                <span className="text-foreground">
                  Llevás <strong>{unidades}</strong> de {MINIMO_MAYORISTA} prendas
                </span>
              )}
              <span className="text-[11px] text-tenue tabular-nums">{pct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-borde">
              <div
                className="h-full rounded-full bg-acento transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Lista de prendas */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lineas.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center border border-borde bg-superficie text-acento">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <p className="mt-4 text-lg font-bold uppercase tracking-tight">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-tenue">
                Elegí prendas del catálogo y sumá al menos {MINIMO_MAYORISTA} unidades para
                enviar tu pedido por mayor.
              </p>
              <button
                type="button"
                onClick={cerrarCarrito}
                className="mt-6 bg-acento px-6 py-2.5 text-xs font-black uppercase tracking-wider text-black"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {lineas.map((l, i) => (
                <div
                  key={`${l.slug}-${l.talle}-${l.color}`}
                  className="flex gap-3 border border-borde bg-superficie p-3"
                >
                  <div className="h-20 w-16 shrink-0 overflow-hidden border border-borde">
                    {l.producto.foto ? (
                      <Image
                        src={`${BASE_PATH}/prod/${l.slug}.jpg`}
                        alt={l.producto.nombre}
                        width={96}
                        height={120}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PrendaPlaceholder
                        categoria={l.producto.categoria}
                        hex={l.producto.colores[0].hex}
                        nombre=""
                      />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-foreground">
                          {l.producto.nombre}
                        </p>
                        <p className="mt-0.5 text-[11px] text-tenue">
                          Talle <strong>{l.talle}</strong> · {l.color}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => quitar(i)}
                        aria-label={`Quitar ${l.producto.nombre}`}
                        className="px-1 text-xs text-tenue transition-colors hover:text-foreground"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-borde bg-background">
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(i, l.cantidad - 1)}
                          aria-label="Restar uno"
                          className="px-2.5 py-1 text-xs text-tenue hover:text-foreground"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {l.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(i, l.cantidad + 1)}
                          aria-label="Sumar uno"
                          className="px-2.5 py-1 text-xs text-tenue hover:text-foreground"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-bold text-acento tabular-nums">
                        {precio(l.subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={vaciar}
                className="text-xs text-tenue underline hover:text-foreground"
              >
                Vaciar carrito
              </button>

              {/* Formulario de datos del pedido */}
              <div className="space-y-3 border-t border-borde pt-4">
                <div>
                  <label htmlFor="carrito-nombre" className="block text-xs font-bold text-foreground">
                    Tu nombre
                  </label>
                  <input
                    id="carrito-nombre"
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Lucas Gómez"
                    className="mt-1.5 w-full rounded-xl border border-borde bg-superficie px-3.5 py-2.5 text-sm text-foreground placeholder:text-tenue outline-none transition-colors focus:border-acento"
                  />
                </div>

                <div>
                  <label htmlFor="carrito-direccion" className="block text-xs font-bold text-foreground">
                    Dirección / Localidad
                  </label>
                  <input
                    id="carrito-direccion"
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Ej: Av. Corrientes 1234, CABA"
                    className="mt-1.5 w-full rounded-xl border border-borde bg-superficie px-3.5 py-2.5 text-sm text-foreground placeholder:text-tenue outline-none transition-colors focus:border-acento"
                  />
                </div>

                <div>
                  <label htmlFor="carrito-entrega" className="block text-xs font-bold text-foreground">
                    Método de entrega
                  </label>
                  <select
                    id="carrito-entrega"
                    value={entrega}
                    onChange={(e) => setEntrega(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-borde bg-superficie px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-acento"
                  >
                    <option value="Envío a domicilio / Expreso">Envío a domicilio / Expreso</option>
                    <option value="Correo Argentino / Andreani">Correo Argentino / Andreani</option>
                    <option value="Retiro en showroom">Retiro en showroom</option>
                  </select>
                </div>

                <div className="rounded-xl border border-borde bg-superficie p-3.5 text-xs">
                  <div className="flex items-center justify-between text-tenue">
                    <span>
                      Subtotal ({unidades} {unidades === 1 ? "prenda" : "prendas"})
                    </span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {precio(total)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-tenue">
                    <span>Envío</span>
                    <span className="font-bold text-acento">
                      {entrega === "Retiro en showroom" ? "GRATIS" : "A coordinar"}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between border-t border-borde pt-2.5">
                    <span className="text-sm font-black uppercase tracking-wide text-foreground">
                      Total
                    </span>
                    <span className="text-lg font-black text-acento tabular-nums">
                      {precio(total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pie fijo del carrito */}
        {lineas.length > 0 && (
          <div className="border-t border-borde bg-superficie px-5 py-4">
            {cumpleMinimo ? (
              <a
                href={linkPedido(lineas, "mayorista", total, { nombre, direccion, entrega })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-acento px-5 py-3 text-center text-xs font-black uppercase tracking-wider text-black transition-opacity hover:opacity-90"
              >
                Enviar pedido por WhatsApp ({precio(total)})
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex min-h-[46px] w-full cursor-not-allowed items-center justify-center bg-zinc-700 px-5 py-3 text-center text-xs font-bold uppercase tracking-wide text-zinc-300"
              >
                Aún falta agregar {faltanParaMayorista}{" "}
                {faltanParaMayorista === 1 ? "prenda más" : "prendas más"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
