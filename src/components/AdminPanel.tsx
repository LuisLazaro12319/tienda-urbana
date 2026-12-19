"use client";

import { useState } from "react";
import Link from "next/link";
import { productos, CATEGORIAS } from "@/data/productos";
import { precio } from "@/lib/formato";
import { SelectorPaleta } from "@/components/SelectorPaleta";
import { useTienda } from "@/context/TiendaContext";
import { MARCA, MINIMO_MAYORISTA, BASE_PATH, FONDOS, PROMOS } from "@/lib/config";

/* WhatsApp de contacto para activar el panel (número del desarrollador). */
const WA_CONTACTO = "5491156199449";

/* Mismas frases que la cinta desplazable real del inicio (src/app/page.tsx). */
const TEXTOS_CINTA_DEMO = [
  "FABRICACIÓN PROPIA",
  "HASTA 50% OFF POR MAYOR",
  "DISEÑOS ACTUALES",
  "ENVÍOS A TODO EL PAÍS",
  "COMPRA SEGURA",
];

type Vista = "inicio" | "productos" | "categorias" | "promos" | "web" | "colores" | "config";

const NAV: { id: Vista; nombre: string; icono: string }[] = [
  { id: "inicio", nombre: "Inicio", icono: "🏠" },
  { id: "productos", nombre: "Productos", icono: "👗" },
  { id: "categorias", nombre: "Categorías", icono: "🗂️" },
  { id: "promos", nombre: "Promos", icono: "🔥" },
  { id: "web", nombre: "Inicio de la web", icono: "🖼️" },
  { id: "colores", nombre: "Colores y tema", icono: "🎨" },
  { id: "config", nombre: "Configuración", icono: "⚙️" },
];

/* Campo deshabilitado reutilizable (maqueta). */
function Campo({ label, valor, placeholder, area = false }: { label: string; valor?: string; placeholder?: string; area?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-tenue">{label}</label>
      {area ? (
        <textarea rows={3} disabled defaultValue={valor} placeholder={placeholder}
          className="w-full cursor-not-allowed resize-none rounded-lg border border-borde bg-superficie px-3.5 py-2.5 text-sm text-foreground placeholder:text-tenue/60" />
      ) : (
        <input disabled defaultValue={valor} placeholder={placeholder}
          className="w-full cursor-not-allowed rounded-lg border border-borde bg-superficie px-3.5 py-2.5 text-sm text-foreground placeholder:text-tenue/60" />
      )}
    </div>
  );
}

function CampoSelect({ label, valor }: { label: string; valor: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-tenue">{label}</label>
      <div className="flex cursor-not-allowed items-center justify-between rounded-lg border border-borde bg-superficie px-3.5 py-2.5 text-sm text-foreground">
        <span>{valor}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </div>
    </div>
  );
}

function CheckMock({ label, checked = false }: { label: string; checked?: boolean }) {
  return (
    <label className="flex cursor-not-allowed items-center gap-2 text-sm">
      <input type="checkbox" disabled defaultChecked={checked} className="h-4 w-4 accent-[var(--acento)]" />
      {label}
    </label>
  );
}

function IconoFoto() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m3 17 5-4 4 3 3-2 6 5" />
    </svg>
  );
}

/* Bloque SIMPLIFICADO fotos + colores:
   1) Foto principal, 2) Galería con el resto de fotos, 3) Colores disponibles (sin foto por color). */
function BloqueFotosColores() {
  const [colores, setColores] = useState([
    { hex: "#1c1c1c", n: "Negro" },
    { hex: "#e5a7bd", n: "Rosa" },
    { hex: "#a9cfe8", n: "Celeste" },
  ]);
  const [abierto, setAbierto] = useState(false);
  const [hex, setHex] = useState("#c4b0dd");
  const [nombre, setNombre] = useState("");

  function agregar() {
    setColores((prev) => [...prev, { hex, n: nombre.trim() || "Color" }]);
    setNombre("");
    setHex("#c4b0dd");
    setAbierto(false);
  }

  return (
    <div className="rounded-xl border border-borde bg-superficie/40 p-4 sm:col-span-2">
      <h3 className="text-sm font-semibold">Fotos y colores</h3>
      <p className="mt-0.5 text-xs text-tenue">
        Subí la <strong className="text-foreground">foto principal</strong>, sumá las <strong className="text-foreground">fotos adicionales</strong> del producto y marcá los <strong className="text-foreground">colores disponibles</strong>.
      </p>

      {/* 1. FOTO PRINCIPAL + 2. RESTO DE FOTOS */}
      <div className="mt-4 grid gap-3 sm:grid-cols-12">
        <div className="rounded-lg border border-acento/40 bg-background p-3.5 sm:col-span-4">
          <span className="inline-block rounded-full bg-acento/15 px-2 py-0.5 text-[11px] font-semibold text-acento">
            1. Foto principal
          </span>
          <p className="mt-1 text-[11px] text-tenue">Portada en el catálogo</p>
          <div className="mt-2.5 flex h-24 w-full cursor-not-allowed flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-acento/50 bg-superficie text-xs text-acento">
            <IconoFoto />
            <span>Subir portada</span>
          </div>
        </div>

        <div className="rounded-lg border border-borde bg-background p-3.5 sm:col-span-8">
          <span className="inline-block rounded-full bg-superficie px-2 py-0.5 text-[11px] font-semibold text-foreground">
            2. Resto de fotos del producto (opcional)
          </span>
          <p className="mt-1 text-[11px] text-tenue">
            Espalda, detalles, puesta o de otros colores — todas juntas en la galería
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="flex h-20 w-16 cursor-not-allowed flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-borde bg-superficie text-[10px] text-tenue"
              >
                <IconoFoto />
                <span>+ Foto</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. COLORES DISPONIBLES (solo pastillas, sin pedir foto por color) */}
      <div className="mt-3 rounded-lg border border-borde bg-background p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-foreground">3. Colores disponibles</span>
            <p className="text-[11px] text-tenue">
              Solo indicás qué colores hay en stock para que el cliente elija al comprar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            className="flex items-center gap-1.5 rounded-none border border-dashed border-acento px-3 py-1.5 text-xs font-medium text-acento transition-colors hover:bg-acento/10"
          >
            <span>+ Agregar color</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {colores.map((c, i) => (
            <span
              key={`${c.n}-${i}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-superficie py-1 pl-1.5 pr-2.5 text-xs"
            >
              <span className="h-4 w-4 rounded-full border border-borde" style={{ backgroundColor: c.hex }} />
              <span>{c.n}</span>
              <button
                type="button"
                onClick={() => setColores((prev) => prev.filter((_, j) => j !== i))}
                className="ml-1 text-tenue transition-colors hover:text-[#c0392b]"
                aria-label={`Quitar ${c.n}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {abierto && (
          <div className="mt-3 rounded-xl border border-acento/40 bg-superficie/40 p-3.5">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="mb-1 block text-[11px] text-tenue">Tono</label>
                <input
                  type="color"
                  value={hex}
                  onChange={(e) => setHex(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-none border border-borde bg-background p-1"
                />
              </div>
              <div className="min-w-[130px] flex-1">
                <label className="mb-1 block text-[11px] text-tenue">Nombre del color</label>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Lila, Verde oliva..."
                  className="w-full rounded-lg border border-borde bg-background px-3 py-2 text-sm text-foreground placeholder:text-tenue/60"
                />
              </div>
              <button
                type="button"
                onClick={agregar}
                className="rounded-none bg-acento px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-opacity hover:opacity-90"
              >
                Agregar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PreviewFondo({ archivo, nota }: { archivo: string; nota: string }) {
  return (
    <div>
      <div
        className="relative mb-1.5 flex h-28 items-center justify-center overflow-hidden rounded-lg border border-borde bg-superficie bg-cover bg-center px-4 text-center text-[11px] text-tenue"
        style={archivo ? { backgroundImage: `url(${BASE_PATH}/${archivo})` } : undefined}
      >
        {!archivo && <span>Sin imagen — toma el color de la tienda</span>}
        <span className="absolute bottom-2 right-2 cursor-not-allowed rounded-none bg-background/90 px-3 py-1.5 text-xs font-semibold text-acento">🖼️ Cambiar imagen</span>
      </div>
      <p className="text-[11px] text-tenue">{nota}</p>
    </div>
  );
}

function Bloqueado() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button disabled className="cursor-not-allowed rounded-none bg-borde px-5 py-2.5 text-sm font-semibold text-tenue">🔒 Guardar</button>
      <span className="text-xs text-tenue">Disponible cuando actives tu plan de panel</span>
    </div>
  );
}

function Acciones({ agotado = false }: { agotado?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <span className="cursor-not-allowed rounded-none border border-borde bg-superficie px-2.5 py-1 text-xs font-medium text-tenue">✏️ Editar</span>
      {agotado ? (
        <span className="cursor-not-allowed rounded-none border border-[#bfe6cd] bg-[#e6f6ec] px-2.5 py-1 text-xs font-medium text-[#1c8a4d]">✅ Reponer</span>
      ) : (
        <span className="cursor-not-allowed rounded-none border border-[#f3c9c4] bg-[#fdf2f1] px-2.5 py-1 text-xs font-medium text-[#c0392b]">🔴 Marcar agotado</span>
      )}
      <span className="cursor-not-allowed rounded-none border border-borde bg-superficie px-2.5 py-1 text-xs font-medium text-tenue">🗑️ Eliminar</span>
    </div>
  );
}

export function AdminPanel() {
  const [vista, setVista] = useState<Vista>("inicio");
  const { nieveActiva, setNieveActiva } = useTienda();
  const tituloVista = NAV.find((n) => n.id === vista)!.nombre;

  return (
    <div className="min-h-screen bg-superficie/60">
      <style>{`
        @keyframes marquee-panel {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-loop-panel {
          width: max-content;
          animation: marquee-panel 18s linear infinite;
        }
      `}</style>
      {/* Ribbon */}
      <div className="sticky top-0 z-30 bg-acento px-4 py-2.5 text-center text-sm font-semibold text-white">
        ℹ️ Vista previa del panel — así lo manejarías vos. La edición en vivo se activa al confirmar tu plan.
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col bg-[#12283d] p-5 text-white md:flex" style={{ minHeight: "calc(100vh - 44px)" }}>
          <div className="mb-8 text-lg font-extrabold italic tracking-tighter">{MARCA.nombre}</div>
          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setVista(n.id)}
                className={`flex items-center gap-2.5 rounded-none px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  vista === n.id ? "bg-white/15 text-white" : "text-white/70 hover:text-white"
                }`}>
                <span>{n.icono}</span> {n.nombre}
              </button>
            ))}
          </nav>
          <div className="mt-auto rounded-lg border border-white/15 bg-white/5 p-3 text-xs leading-relaxed text-white/70">
            <b className="text-white">Modo vista previa.</b> Así verías tu panel para editar el sitio vos misma, sin depender de nadie.
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
          {/* Tabs mobile */}
          <div className="mb-5 flex gap-2 overflow-x-auto md:hidden">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setVista(n.id)}
                className={`shrink-0 rounded-none px-3.5 py-1.5 text-sm font-medium ${
                  vista === n.id ? "bg-acento text-white" : "border border-borde bg-background text-tenue"
                }`}>
                {n.nombre}
              </button>
            ))}
          </div>

          <div className="mb-6 flex items-center justify-between gap-3">
            <h1 className="titulo-display text-2xl">{tituloVista}</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-acento/15 px-3 py-1 text-xs font-semibold text-acento">👁️ Vista previa</span>
          </div>

          {/* ===== INICIO ===== */}
          {vista === "inicio" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { lbl: "Visitas al sitio", val: "128", ex: "Ej. últimos 30 días" },
                  { lbl: "Consultas por WhatsApp", val: "34", ex: "Ej. últimos 30 días" },
                  { lbl: "Productos publicados", val: String(productos.length), ex: "En " + CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.id)).length + " categorías" },
                ].map((s) => (
                  <div key={s.lbl} className="rounded-xl border border-borde bg-background p-5">
                    <div className="text-xs font-semibold uppercase tracking-wide text-tenue">{s.lbl}</div>
                    <div className="titulo-display mt-1 text-3xl text-acento">{s.val}</div>
                    <div className="mt-0.5 text-xs text-tenue">{s.ex}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-4 text-base font-semibold">Resumen</h2>
                <div className="divide-y divide-borde text-sm">
                  <div className="flex justify-between py-2.5"><span>👗 Productos activos</span><b>{productos.length}</b></div>
                  <div className="flex justify-between py-2.5"><span>🏷️ Destacados en la home</span><b>{productos.filter((p) => p.destacado).length}</b></div>
                  <div className="flex justify-between py-2.5"><span>📦 Sin stock</span><b>{productos.filter((p) => p.sinStock).length}</b></div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-acento to-[#1789cf] p-7 text-white">
                <div>
                  <h3 className="text-lg font-bold">¿Te gustaría manejar tu tienda así?</h3>
                  <p className="mt-1 text-sm text-white/85">Activamos el panel real para que edites productos, fotos, precios y el inicio, vos misma.</p>
                </div>
                <a href={`https://wa.me/${WA_CONTACTO}?text=${encodeURIComponent("Hola! Vi la vista previa del panel de la tienda y quiero saber más")}`}
                  target="_blank" rel="noopener noreferrer"
                  className="shrink-0 rounded-none bg-white px-5 py-3 text-sm font-bold text-acento">💬 Consultar</a>
              </div>
            </div>
          )}

          {/* ===== PRODUCTOS ===== */}
          {vista === "productos" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-4 text-base font-semibold">Agregar producto</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label="Nombre" placeholder="Ej: Buzo Oversize" />
                  <CampoSelect label="Categoría" valor="Seleccionar categoría…" />
                  <Campo label="Precio por mayor (desde 10 u.)" placeholder="$ 0" />
                  <Campo label="Precio sugerido" placeholder="$ 0" />
                  <div className="sm:col-span-2"><Campo label="Descripción" area placeholder="Material, composición, detalles…" /></div>
                  <Campo label="Talles (separados por coma)" placeholder="S, M, L, XL" />
                  <div className="flex flex-wrap items-end gap-5">
                    <CheckMock label="Destacar en la home" checked />
                    <CheckMock label="Oferta" />
                    <CheckMock label="Sin stock" />
                  </div>
                  <BloqueFotosColores />
                </div>
                <Bloqueado />
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold">Productos cargados</h2>
                  <span className="cursor-not-allowed rounded-none bg-acento/90 px-3 py-1.5 text-xs font-semibold text-white">+ Agregar producto</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="border-b border-borde text-xs uppercase tracking-wide text-tenue">
                      <tr>
                        <th className="py-2.5 pr-3 font-medium">Producto</th>
                        <th className="py-2.5 pr-3 font-medium">Categoría</th>
                        <th className="py-2.5 pr-3 font-medium">Precio x mayor</th>
                        <th className="py-2.5 pr-3 font-medium">Estado</th>
                        <th className="py-2.5 font-medium">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-borde">
                      {[...productos].sort((a, b) => (b.sinStock ? 1 : 0) - (a.sinStock ? 1 : 0)).slice(0, 8).map((p) => (
                        <tr key={p.slug}>
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-2.5">
                              <span className="h-9 w-9 shrink-0 rounded-md border border-borde" style={{ backgroundColor: p.colores[0].hex }} />
                              <span className="font-medium">{p.nombre}</span>
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 text-tenue">{CATEGORIAS.find((c) => c.id === p.categoria)?.nombre}</td>
                          <td className="py-2.5 pr-3 font-semibold">{precio(p.precioMayorista)}</td>
                          <td className="py-2.5 pr-3">
                            {p.sinStock ? (
                              <span className="rounded-full bg-[#fdf2f1] px-2 py-0.5 text-xs font-semibold text-[#c0392b]">Agotado</span>
                            ) : (
                              <span className="rounded-full bg-[#e6f6ec] px-2 py-0.5 text-xs font-semibold text-[#1c8a4d]">Publicado</span>
                            )}
                          </td>
                          <td className="py-2.5"><Acciones agotado={p.sinStock} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===== CATEGORÍAS ===== */}
          {vista === "categorias" && (
            <div className="rounded-xl border border-borde bg-background p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold">Categorías</h2>
                <span className="cursor-not-allowed rounded-none bg-acento/90 px-3 py-1.5 text-xs font-semibold text-white">+ Agregar categoría</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-left text-sm">
                  <thead className="border-b border-borde text-xs uppercase tracking-wide text-tenue">
                    <tr><th className="py-2.5 pr-3 font-medium">Categoría</th><th className="py-2.5 pr-3 font-medium">Productos</th><th className="py-2.5 pr-3 font-medium">Estado</th><th className="py-2.5 font-medium">Acciones</th></tr>
                  </thead>
                  <tbody className="divide-y divide-borde">
                    {CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.id)).map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-3 font-medium">{c.nombre}</td>
                        <td className="py-2.5 pr-3 text-tenue">{productos.filter((p) => p.categoria === c.id).length}</td>
                        <td className="py-2.5 pr-3"><span className="rounded-full bg-[#e6f6ec] px-2 py-0.5 text-xs font-semibold text-[#1c8a4d]">Publicado</span></td>
                        <td className="py-2.5"><Acciones /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== PROMOS ===== */}
          {vista === "promos" && (
            <div className="rounded-xl border border-borde bg-background p-6">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold">Promos / Ofertas</h2>
                <span className="cursor-not-allowed rounded-none bg-acento/90 px-3 py-1.5 text-xs font-semibold text-white">+ Agregar promo</span>
              </div>
              <p className="mb-4 text-sm text-tenue">Banners que se muestran arriba de Destacados. Si cargás más de uno, <strong className="text-foreground">rotan solos</strong>. Al tocar una promo, la clienta va directo a la <strong className="text-foreground">categoría Ofertas</strong> del catálogo y elige qué comprar.</p>
              <div className="space-y-3">
                {PROMOS.map((promo, i) => (
                  <div key={promo.imagen} className="flex flex-col gap-3 rounded-lg border border-borde bg-superficie p-3 sm:flex-row sm:items-center">
                    <div
                      className="h-24 w-full shrink-0 overflow-hidden rounded-md border border-borde bg-contain bg-center bg-no-repeat sm:w-56"
                      style={{ backgroundImage: `url(${BASE_PATH}/${promo.imagen})` }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{promo.titulo}</p>
                      <p className="text-xs text-tenue">Orden {i + 1} · lleva a Ofertas</p>
                    </div>
                    <Acciones />
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-dashed border-acento bg-acento/5 px-4 py-4 text-sm text-tenue">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🖼️</span>
                  <span><span className="font-semibold text-acento">Subir promo</span> — podés sumar varias y ordenarlas.</span>
                </div>
                <p className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-acento/15 px-2.5 py-1 text-xs font-semibold text-acento">📐 Medida ideal: 1894 × 592 px</span>
                  <span className="text-xs">(proporción 16:5, tipo cartel ancho). Con esa medida entra justa, sin recortes.</span>
                </p>
              </div>
              <Bloqueado />
            </div>
          )}

          {/* ===== INICIO DE LA WEB ===== */}
          {vista === "web" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-4 text-base font-semibold">Portada / Hero principal</h2>
                <label className="mb-1.5 block text-xs font-medium text-tenue">Foto del modelo</label>
                <div className="relative mb-1.5 flex h-64 max-w-sm overflow-hidden rounded-lg border border-borde bg-superficie sm:h-72">
                  <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-3 text-center text-[11px] text-tenue">
                    <span className="font-semibold text-foreground">Título</span>
                    <span>Bajada</span>
                    <span className="mt-1 rounded-none border border-borde px-2 py-1 text-[10px]">Botones</span>
                  </div>
                  <div
                    className="relative h-full w-[45%] shrink-0 overflow-hidden bg-cover bg-top"
                    style={{ backgroundImage: `url(${BASE_PATH}/fondo-inicio.jpg)` }}
                  >
                    <div className="absolute inset-y-0 left-0 w-1/2" style={{ background: "linear-gradient(to right, var(--background), transparent)" }} />
                    <span className="absolute bottom-2 right-2 cursor-not-allowed rounded-none bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-acento">🖼️ Cambiar</span>
                  </div>
                </div>
                <p className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-tenue">
                  <span className="rounded-full bg-acento/15 px-2.5 py-1 text-xs font-semibold text-acento">📐 Medida exacta: 812 × 850 px</span>
                  <span>Foto de cuerpo entero (cabeza a los pies), más alta que ancha. Ocupa el costado derecho de la pantalla, de arriba a abajo — no todo el ancho. Se funde sola con el color de tu tienda del lado del texto, así no se nota el corte.</span>
                </p>
                <div className="grid gap-4">
                  <Campo label="Etiqueta de arriba" valor="Indumentaria masculina · Venta por mayor" />
                  <Campo label="Título" valor="Moda oversize y urbana directo de fábrica" />
                  <Campo label="Bajada" area valor="Somos fabricantes. Elegí las prendas, armá tu pedido por mayor y lo cerramos por WhatsApp — con envíos a todo el país." />
                </div>
                <Bloqueado />
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-1 text-base font-semibold">Cinta de frases</h2>
                <p className="mb-4 text-sm text-tenue">La franja que se desliza sola debajo de la portada. Agregá las frases que quieras destacar.</p>
                <div className="overflow-hidden rounded-lg bg-acento py-2.5">
                  <div className="flex animate-marquee-loop-panel whitespace-nowrap gap-6 text-xs font-black uppercase tracking-wider text-black">
                    {[...TEXTOS_CINTA_DEMO, ...TEXTOS_CINTA_DEMO].map((t, i) => (
                      <span key={i} className="flex items-center gap-6">
                        {t}
                        <span className="text-black/50">✦</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TEXTOS_CINTA_DEMO.map((t) => (
                    <span key={t} className="flex items-center gap-1.5 rounded-none border border-borde bg-superficie py-1 pl-2.5 pr-1.5 text-xs">
                      {t}
                      <span className="cursor-not-allowed text-tenue">×</span>
                    </span>
                  ))}
                  <span className="cursor-not-allowed rounded-none border border-dashed border-acento px-2.5 py-1 text-xs font-medium text-acento">+ Agregar frase</span>
                </div>
                <Bloqueado />
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-1 text-base font-semibold">Fondos de secciones</h2>
                <p className="mb-4 text-sm text-tenue">Imágenes de fondo detrás de las prendas. Se ven suaves, con un velo encima para que las fotos resalten.</p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-tenue">Detrás de “Destacados” (inicio)</label>
                    <PreviewFondo archivo={FONDOS.destacados} nota="Detrás de las prendas destacadas del inicio." />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-tenue">Detrás de “Todos los productos”</label>
                    <PreviewFondo archivo={FONDOS.productos} nota="Detrás del catálogo completo." />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-tenue">“Comprá Mayorista” — foto para PC</label>
                    <div
                      className="relative mb-1.5 aspect-[1894/777] w-full overflow-hidden rounded-lg border border-borde bg-superficie bg-cover bg-center"
                      style={{ backgroundImage: `url(${BASE_PATH}/fondo-mayorista.jpg)` }}
                    >
                      <span className="absolute bottom-2 right-2 cursor-not-allowed rounded-none bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-acento">🖼️ Cambiar</span>
                    </div>
                    <p className="text-[11px] text-tenue">📐 Horizontal (ancha) — ideal 1894 × 777 px. Se ve en computadora y tablet.</p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-tenue">“Comprá Mayorista” — foto para celular</label>
                    <div
                      className="relative mb-1.5 aspect-square w-full max-w-[240px] overflow-hidden rounded-lg border border-borde bg-superficie bg-cover bg-center"
                      style={{ backgroundImage: `url(${BASE_PATH}/fondo-mayorista-mobile.jpg)` }}
                    >
                      <span className="absolute bottom-2 right-2 cursor-not-allowed rounded-none bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-acento">🖼️ Cambiar</span>
                    </div>
                    <p className="text-[11px] text-tenue">📐 Cuadrada (1:1) — ideal 1080 × 1080 px. Se ve en el celular; subí un recorte propio para que no se corten las personas.</p>
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-acento/10 px-3 py-2 text-[11px] text-tenue">
                  💡 Esta sección pide <strong className="text-foreground">2 fotos</strong> porque la del celular necesita un recorte distinto al de PC — si usás una sola foto muy panorámica, en el celular se puede cortar lo importante de los costados.
                </p>
                <Bloqueado />
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-1 text-base font-semibold">Bloque “Comprá Mayorista”</h2>
                <p className="mb-4 text-sm text-tenue">La sección grande con foto de fondo, al final del inicio, que invita a comprar por mayor.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label="Etiqueta de arriba" valor="Estilo, comodidad y actitud" />
                  <Campo label="Título" valor="Compra Mayorista" />
                  <Campo label="Mínimo de prendas para precio mayorista" valor={String(MINIMO_MAYORISTA)} />
                  <div className="sm:col-span-2">
                    <Campo label="Texto" area valor={`Moda oversize y urbana al mejor precio, calidad y estilo. Accedé a precios de fábrica desde solo ${MINIMO_MAYORISTA} prendas.`} />
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-acento/10 px-3 py-2 text-[11px] text-tenue">
                  💡 El <strong className="text-foreground">mínimo mayorista</strong> lo definís vos. Se usa en todo el sitio: el catálogo, la ficha y el pedido por WhatsApp toman este número.
                </p>
                <Bloqueado />
              </div>
            </div>
          )}

          {/* ===== COLORES Y TEMA ===== */}
          {vista === "colores" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-borde bg-background p-6">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">Color principal</h2>
                  <span className="rounded-full bg-[#e6f6ec] px-2 py-0.5 text-[11px] font-semibold text-[#1c8a4d]">✨ En vivo</span>
                </div>
                <p className="mb-4 text-sm text-tenue">Elegí el color de los botones, precios y detalles de toda la tienda. Se cambia al instante y queda guardado.</p>
                <SelectorPaleta />
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">Efecto nieve en la tienda</h2>
                  <span className="rounded-full bg-[#e6f6ec] px-2 py-0.5 text-[11px] font-semibold text-[#1c8a4d]">✨ En vivo</span>
                </div>
                <p className="mb-4 text-sm text-tenue">Activá o desactivá la nieve que cae en la tienda principal. Este control solo se ve acá en el panel.</p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setNieveActiva(true)}
                    aria-pressed={nieveActiva}
                    className={`rounded-none border px-4 py-2 text-sm font-semibold transition-colors ${
                      nieveActiva
                        ? "border-acento bg-acento text-black"
                        : "border-borde bg-superficie text-tenue hover:text-foreground"
                    }`}
                  >
                    ❄️ Nieve activada
                  </button>
                  <button
                    type="button"
                    onClick={() => setNieveActiva(false)}
                    aria-pressed={!nieveActiva}
                    className={`rounded-none border px-4 py-2 text-sm font-semibold transition-colors ${
                      !nieveActiva
                        ? "border-acento bg-acento text-black"
                        : "border-borde bg-superficie text-tenue hover:text-foreground"
                    }`}
                  >
                    🚫 Sin nieve
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-borde bg-background p-6">
                <h2 className="mb-1 text-base font-semibold">Tema por defecto</h2>
                <p className="mb-4 text-sm text-tenue">Con qué modo abre la tienda. Igual, tus clientas pueden cambiar entre claro y oscuro con el botón 🌙 del sitio.</p>
                <div className="flex gap-3">
                  <span className="cursor-not-allowed rounded-none border border-borde bg-superficie px-4 py-2.5 text-sm font-medium text-tenue">☀️ Claro</span>
                  <span className="cursor-not-allowed rounded-none border-2 border-acento bg-superficie px-4 py-2.5 text-sm font-semibold">🌙 Oscuro</span>
                </div>
                <Bloqueado />
              </div>
            </div>
          )}

          {/* ===== CONFIGURACIÓN ===== */}
          {vista === "config" && (
            <div className="rounded-xl border border-borde bg-background p-6">
              <h2 className="mb-4 text-base font-semibold">Datos del negocio</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo label="Nombre de la marca" valor={MARCA.nombre} />
                <Campo label="WhatsApp" valor="+54 9 11 2355-5043" />
                <Campo label="Envíos" valor="A todas las provincias de Argentina" />
                <Campo label="Rubro" valor="Indumentaria masculina · Moda oversize & urbana" />
                <div className="sm:col-span-2"><Campo label="Descripción" area valor={MARCA.descripcion} /></div>
              </div>
              <Bloqueado />
            </div>
          )}

          <p className="mt-8 text-center text-xs text-tenue">
            <Link href="/" className="underline underline-offset-4 hover:text-foreground">← Volver a la tienda</Link>
          </p>
        </main>
      </div>
    </div>
  );
}
