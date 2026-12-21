"use client";

import { useState } from "react";
import Link from "next/link";
import { productos as PRODUCTOS_BASE, CATEGORIAS } from "@/data/productos";
import { precio } from "@/lib/formato";
import { SelectorPaleta } from "@/components/SelectorPaleta";
import { useTienda } from "@/context/TiendaContext";
import { MARCA, MINIMO_MAYORISTA, BASE_PATH } from "@/lib/config";
import type { Categoria, Color, Producto } from "@/lib/types";

const COLORES_PALETA: Color[] = [
  { nombre: "Negro", hex: "#111111" },
  { nombre: "Blanco", hex: "#f5f5f5" },
  { nombre: "Gris", hex: "#737373" },
  { nombre: "Beige", hex: "#d6c5a7" },
  { nombre: "Azul", hex: "#1e3a8a" },
  { nombre: "Rojo", hex: "#dc2626" },
  { nombre: "Verde", hex: "#166534" },
  { nombre: "Rosa", hex: "#e5a7bd" },
  { nombre: "Celeste", hex: "#7dd3fc" },
  { nombre: "Marrón", hex: "#78350f" },
];

export function AdminPanel() {
  const { nieveActiva, setNieveActiva } = useTienda();
  const [tab, setTab] = useState<"productos" | "datos">("productos");
  const [lista, setLista] = useState<Producto[]>(PRODUCTOS_BASE);
  const [guardadoMsg, setGuardadoMsg] = useState("");

  // Modal agregar / editar producto
  const [editando, setEditando] = useState<{
    index: number | null;
    draft: Producto;
    tallesTexto: string;
    colorCustomHex: string;
  } | null>(null);

  // Datos editables de tienda (demo)
  const [nombreTienda, setNombreTienda] = useState<string>(MARCA.nombre);
  const [ubicacion, setUbicacion] = useState<string>(MARCA.ubicacion);
  const [direccion, setDireccion] = useState<string>(MARCA.direccion);
  const [minimoMayorista, setMinimoMayorista] = useState<number>(MINIMO_MAYORISTA);

  const mostrarAviso = (msg: string) => {
    setGuardadoMsg(msg);
    setTimeout(() => setGuardadoMsg(""), 3000);
  };

  const toggleRapido = (index: number, campo: "oferta" | "sinStock") => {
    setLista((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [campo]: !item[campo] } : item)),
    );
  };

  const abrirNuevo = () => {
    const nuevo: Producto = {
      slug: `producto-${Date.now()}`,
      nombre: "",
      categoria: "buzos",
      precioMinorista: 25000,
      precioMayorista: 20000,
      descripcion: "",
      detalle: "",
      colores: [{ nombre: "Negro", hex: "#111111" }],
      talles: ["S", "M", "L", "XL"],
      foto: false,
      oferta: false,
      sinStock: false,
    };
    setEditando({
      index: null,
      draft: nuevo,
      tallesTexto: "S, M, L, XL",
      colorCustomHex: "#f5c542",
    });
  };

  const abrirEditar = (index: number) => {
    const p = lista[index];
    setEditando({
      index,
      draft: { ...p, colores: [...p.colores] },
      tallesTexto: p.talles.join(", "),
      colorCustomHex: "#f5c542",
    });
  };

  const toggleColorPaleta = (c: Color) => {
    if (!editando) return;
    const existe = editando.draft.colores.some(
      (x) => x.hex.toLowerCase() === c.hex.toLowerCase(),
    );
    const nextColores = existe
      ? editando.draft.colores.filter((x) => x.hex.toLowerCase() !== c.hex.toLowerCase())
      : [...editando.draft.colores, c];

    setEditando({
      ...editando,
      draft: { ...editando.draft, colores: nextColores },
    });
  };

  const agregarColorCustom = (hex: string) => {
    if (!editando) return;
    const yaEsta = editando.draft.colores.some(
      (x) => x.hex.toLowerCase() === hex.toLowerCase(),
    );
    if (yaEsta) return;
    setEditando({
      ...editando,
      colorCustomHex: hex,
      draft: {
        ...editando.draft,
        colores: [...editando.draft.colores, { nombre: "Personalizado", hex }],
      },
    });
  };

  const confirmarProducto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando) return;
    const { index, draft, tallesTexto } = editando;

    const talles = tallesTexto
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const actualizado: Producto = {
      ...draft,
      nombre: draft.nombre.trim() || "Producto sin nombre",
      talles: talles.length > 0 ? talles : ["Único"],
      colores:
        draft.colores.length > 0 ? draft.colores : [{ nombre: "Negro", hex: "#111111" }],
    };

    setLista((prev) => {
      if (index === null) return [actualizado, ...prev];
      const next = [...prev];
      next[index] = actualizado;
      return next;
    });
    setEditando(null);
    mostrarAviso("¡Cambios aplicados (demo)!");
  };

  const eliminarProducto = (index: number) => {
    setLista((prev) => prev.filter((_, i) => i !== index));
    mostrarAviso("Producto quitado de la vista demo.");
  };

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      {/* Topbar simple */}
      <header className="sticky top-0 z-40 border-b border-borde bg-background/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-borde bg-superficie px-3 py-2 text-xs font-bold hover:border-acento"
            >
              ← Ver tienda
            </Link>
            <h1 className="text-sm font-black uppercase tracking-wide sm:text-base">
              Panel Admin
            </h1>
          </div>

          <button
            type="button"
            onClick={() => mostrarAviso("¡Cambios guardados!")}
            className="rounded-xl bg-acento px-4 py-2 text-xs font-black text-black shadow transition active:scale-95"
          >
            Guardar
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-4 p-4">
        <div className="rounded-2xl border border-acento/30 bg-superficie px-4 py-2.5 text-xs text-tenue">
          <strong className="text-acento">Vista demo:</strong> así maneja el dueño su tienda desde el
          celular sin depender de nadie.
        </div>

        {guardadoMsg && (
          <div className="rounded-2xl border border-acento/40 bg-acento/15 px-4 py-2.5 text-xs font-bold text-acento">
            ✓ {guardadoMsg}
          </div>
        )}

        {/* 2 Tabs simples */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("productos")}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === "productos"
                ? "bg-acento text-black"
                : "border border-borde bg-superficie text-tenue hover:text-foreground"
            }`}
          >
            Productos ({lista.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("datos")}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === "datos"
                ? "bg-acento text-black"
                : "border border-borde bg-superficie text-tenue hover:text-foreground"
            }`}
          >
            Datos, Nieve y Tema
          </button>
        </div>

        {tab === "productos" ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-2 rounded-xl bg-acento px-4 py-2.5 text-xs font-black text-black shadow transition active:scale-95"
            >
              + Agregar nuevo producto
            </button>

            {/* LISTA COMPACTA DE PRODUCTOS CON ATAJOS RÁPIDOS */}
            <div className="divide-y divide-borde overflow-hidden rounded-2xl border border-borde bg-superficie">
              {lista.map((p, idx) => {
                const catNombre =
                  CATEGORIAS.find((c) => c.id === p.categoria)?.nombre ?? p.categoria;
                return (
                  <div
                    key={p.slug}
                    className="flex flex-col justify-between gap-2.5 p-3 sm:flex-row sm:items-center sm:px-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-borde bg-background">
                        {p.foto ? (
                          <img
                            src={`${BASE_PATH}/prod/${p.slug}.jpg`}
                            alt={p.nombre}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-tenue">Foto</span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-foreground sm:text-sm">
                          {p.nombre}
                        </p>
                        <p className="truncate text-[11px] text-tenue">
                          {catNombre} ·{" "}
                          <strong className="text-acento">{precio(p.precioMayorista)}</strong> ·{" "}
                          {p.talles.join(", ")}
                        </p>
                      </div>
                    </div>

                    {/* Atajos rápidos + Editar + Eliminar */}
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleRapido(idx, "oferta")}
                        className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                          p.oferta
                            ? "bg-acento text-black"
                            : "border border-borde bg-background text-tenue hover:text-foreground"
                        }`}
                      >
                        Oferta
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleRapido(idx, "sinStock")}
                        className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                          p.sinStock
                            ? "bg-red-500 text-white"
                            : "border border-borde bg-background text-tenue hover:text-foreground"
                        }`}
                      >
                        Sin stock
                      </button>

                      <button
                        type="button"
                        onClick={() => abrirEditar(idx)}
                        className="rounded-xl border border-borde bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:border-acento"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => eliminarProducto(idx)}
                        aria-label={`Eliminar ${p.nombre}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-borde bg-background text-xs text-tenue hover:border-red-500 hover:text-red-400"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5 rounded-2xl border border-borde bg-superficie p-5">
            {/* Switch efecto nieve navideña */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-borde bg-background p-3.5">
              <div>
                <p className="text-xs font-extrabold text-foreground">
                  Efecto de nieve navideña
                </p>
                <p className="text-[11px] text-tenue">
                  Prendé o apagá los copos de nieve en toda la tienda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNieveActiva(!nieveActiva)}
                className={`rounded-xl px-3.5 py-2 text-xs font-black transition ${
                  nieveActiva
                    ? "bg-acento text-black"
                    : "border border-borde bg-superficie text-tenue"
                }`}
              >
                {nieveActiva ? "Nieve: ON" : "Nieve: OFF"}
              </button>
            </div>

            {/* Datos de la tienda */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-tenue">Nombre de la tienda</label>
                <input
                  type="text"
                  value={nombreTienda}
                  onChange={(e) => setNombreTienda(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-sm outline-none focus:border-acento"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-tenue">
                  Mínimo mayorista (prendas)
                </label>
                <input
                  type="number"
                  value={minimoMayorista}
                  onChange={(e) => setMinimoMayorista(parseInt(e.target.value, 10) || 1)}
                  className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-sm outline-none focus:border-acento"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-tenue">Ubicación</label>
                <input
                  type="text"
                  value={ubicacion}
                  onChange={(e) => setUbicacion(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-sm outline-none focus:border-acento"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-tenue">Dirección / Envíos</label>
                <input
                  type="text"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-sm outline-none focus:border-acento"
                />
              </div>
            </div>

            {/* Paleta de colores */}
            <div className="border-t border-borde pt-4">
              <p className="mb-2 text-xs font-bold text-tenue">Paleta de colores de la tienda</p>
              <SelectorPaleta />
            </div>
          </div>
        )}
      </div>

      {/* MODAL AGREGAR / EDITAR PRODUCTO */}
      {editando && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editando.index === null ? "Agregar nuevo producto" : "Editar producto"}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setEditando(null)}
        >
          <form
            onSubmit={confirmarProducto}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-borde bg-superficie p-5 text-foreground shadow-2xl sm:rounded-3xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-borde pb-3">
              <h2 className="text-base font-extrabold">
                {editando.index === null ? "Agregar nuevo producto" : "Editar producto"}
              </h2>
              <button
                type="button"
                onClick={() => setEditando(null)}
                aria-label="Cerrar"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-borde bg-background text-xs text-tenue"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              {/* Foto principal */}
              <div className="w-full shrink-0 space-y-2 sm:w-40">
                <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl border border-borde bg-background">
                  {editando.draft.foto ? (
                    <img
                      src={`${BASE_PATH}/prod/${editando.draft.slug}.jpg`}
                      alt={editando.draft.nombre || "Producto"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-tenue">Foto principal</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    mostrarAviso("En producción acá subís o encuadrás la foto desde el celu.")
                  }
                  className="w-full rounded-xl bg-acento py-2 text-xs font-black text-black"
                >
                  Subir foto
                </button>
              </div>

              {/* Campos */}
              <div className="flex-1 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold text-tenue">
                      Nombre del producto
                    </label>
                    <input
                      type="text"
                      required
                      value={editando.draft.nombre}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          draft: { ...editando.draft, nombre: e.target.value },
                        })
                      }
                      placeholder="Ej: Buzo Oversize"
                      className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-xs font-bold outline-none focus:border-acento"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-tenue">Categoría</label>
                    <select
                      value={editando.draft.categoria}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          draft: {
                            ...editando.draft,
                            categoria: e.target.value as Categoria,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-xs outline-none focus:border-acento"
                    >
                      {CATEGORIAS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold text-tenue">Precio (ARS)</label>
                    <input
                      type="number"
                      value={editando.draft.precioMayorista}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          draft: {
                            ...editando.draft,
                            precioMayorista: parseInt(e.target.value, 10) || 0,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-xs font-bold outline-none focus:border-acento"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-tenue">
                      Talles (separados por coma)
                    </label>
                    <input
                      type="text"
                      value={editando.tallesTexto}
                      onChange={(e) =>
                        setEditando({ ...editando, tallesTexto: e.target.value })
                      }
                      placeholder="S, M, L, XL"
                      className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-xs outline-none"
                    />
                  </div>
                </div>

                {/* Selector visual de colores con circulitos + selector libre */}
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold text-tenue">
                    Colores disponibles (tocá para elegir)
                  </label>
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-borde bg-background p-2.5">
                    {COLORES_PALETA.map((c) => {
                      const activo = editando.draft.colores.some(
                        (x) => x.hex.toLowerCase() === c.hex.toLowerCase(),
                      );
                      return (
                        <button
                          key={c.hex}
                          type="button"
                          title={c.nombre}
                          aria-label={c.nombre}
                          onClick={() => toggleColorPaleta(c)}
                          className={`h-7 w-7 rounded-full border-2 transition ${
                            activo
                              ? "scale-110 border-acento ring-2 ring-acento/40"
                              : "border-borde opacity-70 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}

                    {/* Selector arcoíris de cualquier color del mundo */}
                    <label
                      title="Elegir otro color"
                      className="flex h-7 cursor-pointer items-center gap-1 rounded-full border border-dashed border-acento/60 px-2.5 text-[11px] font-bold text-acento"
                    >
                      <span>+ Otro</span>
                      <input
                        type="color"
                        value={editando.colorCustomHex}
                        onChange={(e) => agregarColorCustom(e.target.value)}
                        className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-tenue">Descripción</label>
                  <textarea
                    rows={2}
                    value={editando.draft.descripcion}
                    onChange={(e) =>
                      setEditando({
                        ...editando,
                        draft: { ...editando.draft, descripcion: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editando.draft.oferta)}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          draft: { ...editando.draft, oferta: e.target.checked },
                        })
                      }
                      className="accent-[var(--acento)]"
                    />
                    Marcar en Oferta
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editando.draft.sinStock)}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          draft: { ...editando.draft, sinStock: e.target.checked },
                        })
                      }
                      className="accent-[var(--acento)]"
                    />
                    Agotado / Sin stock
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5 border-t border-borde pt-4">
              <button
                type="button"
                onClick={() => setEditando(null)}
                className="flex-1 rounded-xl border border-borde bg-background py-2.5 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-acento py-2.5 text-xs font-black text-black shadow"
              >
                {editando.index === null ? "Guardar nuevo producto" : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
