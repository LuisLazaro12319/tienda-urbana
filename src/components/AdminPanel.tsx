"use client";

import { useState } from "react";
import Link from "next/link";
import { productos as PRODUCTOS_BASE, CATEGORIAS } from "@/data/productos";
import { precio } from "@/lib/formato";
import { SelectorPaleta } from "@/components/SelectorPaleta";
import { useTienda } from "@/context/TiendaContext";
import { MARCA, MINIMO_MAYORISTA, BASE_PATH } from "@/lib/config";
import type { Categoria, Producto } from "@/lib/types";

export function AdminPanel() {
  const { nieveActiva, setNieveActiva } = useTienda();
  const [tab, setTab] = useState<"productos" | "datos">("productos");
  const [lista, setLista] = useState<Producto[]>(PRODUCTOS_BASE);
  const [guardadoMsg, setGuardadoMsg] = useState("");

  // Modal agregar / editar producto
  const [editando, setEditando] = useState<{
    index: number | null;
    draft: Producto;
    coloresTexto: string;
    tallesTexto: string;
  } | null>(null);

  // Datos editables de tienda (demo)
  const [nombreTienda, setNombreTienda] = useState<string>(MARCA.nombre);
  const [ubicacion, setUbicacion] = useState<string>(MARCA.ubicacion);
  const [direccion, setDireccion] = useState<string>(MARCA.direccion);
  const [minimoMayorista, setMinimoMayorista] = useState<number>(MINIMO_MAYORISTA);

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
      coloresTexto: "Negro, Gris, Blanco",
      tallesTexto: "S, M, L, XL",
    });
  };

  const abrirEditar = (index: number) => {
    const p = lista[index];
    setEditando({
      index,
      draft: { ...p },
      coloresTexto: p.colores.map((c) => c.nombre).join(", "),
      tallesTexto: p.talles.join(", "),
    });
  };

  const confirmarProducto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando) return;
    const { index, draft, coloresTexto, tallesTexto } = editando;

    const talles = tallesTexto
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const colores = coloresTexto
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean)
      .map((nombre, i) => ({
        nombre,
        hex: draft.colores[i]?.hex ?? "#1c1c1c",
      }));

    const actualizado: Producto = {
      ...draft,
      nombre: draft.nombre.trim() || "Producto sin nombre",
      talles: talles.length > 0 ? talles : ["Único"],
      colores: colores.length > 0 ? colores : [{ nombre: "Negro", hex: "#111111" }],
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

  const mostrarAviso = (msg: string) => {
    setGuardadoMsg(msg);
    setTimeout(() => setGuardadoMsg(""), 3000);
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

            {/* LISTA COMPACTA DE PRODUCTOS */}
            <div className="divide-y divide-borde overflow-hidden rounded-2xl border border-borde bg-superficie">
              {lista.map((p, idx) => {
                const catNombre =
                  CATEGORIAS.find((c) => c.id === p.categoria)?.nombre ?? p.categoria;
                return (
                  <div
                    key={p.slug}
                    className="flex items-center justify-between gap-3 p-3 sm:px-4"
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
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-extrabold text-foreground sm:text-sm">
                            {p.nombre}
                          </p>
                          {p.sinStock && (
                            <span className="shrink-0 rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
                              Sin stock
                            </span>
                          )}
                          {p.oferta && !p.sinStock && (
                            <span className="shrink-0 rounded bg-acento/20 px-1.5 py-0.5 text-[10px] font-bold text-acento">
                              Oferta
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] text-tenue">
                          {catNombre} · <strong className="text-acento">{precio(p.precioMayorista)}</strong> · {p.talles.join(", ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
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
                  onClick={() => mostrarAviso("En producción acá subís o encuadrás la foto desde el celu.")}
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

                <div className="grid gap-3 sm:grid-cols-3">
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
                  <div>
                    <label className="block text-[11px] font-bold text-tenue">
                      Colores disponibles
                    </label>
                    <input
                      type="text"
                      value={editando.coloresTexto}
                      onChange={(e) =>
                        setEditando({ ...editando, coloresTexto: e.target.value })
                      }
                      placeholder="Negro, Blanco"
                      className="mt-1 w-full rounded-xl border border-borde bg-background px-3 py-2 text-xs outline-none"
                    />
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
