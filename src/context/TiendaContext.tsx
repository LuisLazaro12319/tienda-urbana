"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getProducto } from "@/data/productos";
import {
  FILAS_MEDIDA_BASE,
  MEDIDAS_ESTANDAR_POR_CATEGORIA,
  type TablaMedidasPorCategoria,
} from "@/data/medidasTalles";
import { MINIMO_MAYORISTA } from "@/lib/config";
import type { ItemCarrito, Modo, Producto } from "@/lib/types";

const CLAVE_CARRITO = "tapias.carrito";
const CLAVE_MODO = "tapias.modo";
const CLAVE_NIEVE = "tienda.nieve";
const CLAVE_MEDIDAS = "tienda.medidas";
const CLAVE_CATS_EXTRA = "tienda.categoriasExtra";

export type CategoriaExtra = { id: string; nombre: string };

type LineaCarrito = ItemCarrito & {
  producto: Producto;
  unitario: number;
  subtotal: number;
};

type Tienda = {
  modo: Modo;
  setModo: (modo: Modo) => void;
  items: ItemCarrito[];
  lineas: LineaCarrito[];
  unidades: number;
  total: number;
  /** Cuántas unidades faltan para poder cerrar un pedido mayorista. */
  faltanParaMayorista: number;
  cumpleMinimo: boolean;
  carritoAbierto: boolean;
  abrirCarrito: () => void;
  cerrarCarrito: () => void;
  nieveActiva: boolean;
  setNieveActiva: (activa: boolean) => void;
  medidasTalles: TablaMedidasPorCategoria;
  categoriasExtra: CategoriaExtra[];
  agregarCategoriaMedida: (nombre: string) => string | null;
  actualizarMedidaTalle: (
    categoria: string,
    index: number,
    campo: "equivalencia" | "medida",
    valor: string,
  ) => void;
  restaurarMedidasEstandar: () => void;
  precioDe: (producto: Producto) => number;
  agregar: (item: ItemCarrito) => void;
  cambiarCantidad: (indice: number, cantidad: number) => void;
  quitar: (indice: number) => void;
  vaciar: () => void;
  /** false hasta que se leyó localStorage: evita mismatch de hidratación. */
  listo: boolean;
};

const TiendaContext = createContext<Tienda | null>(null);

function mismaLinea(a: ItemCarrito, b: ItemCarrito) {
  return a.slug === b.slug && a.talle === b.talle && a.color === b.color;
}

export function TiendaProvider({ children }: { children: React.ReactNode }) {
  const [modo, setModoState] = useState<Modo>("mayorista");
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [nieveActiva, setNieveState] = useState(true);
  const [medidasTalles, setMedidasTalles] = useState<TablaMedidasPorCategoria>(
    MEDIDAS_ESTANDAR_POR_CATEGORIA,
  );
  const [categoriasExtra, setCategoriasExtra] = useState<CategoriaExtra[]>([]);
  const [listo, setListo] = useState(false);

  // Restaurar del navegador una sola vez, ya montado el componente.
  //
  // El lint desaconseja llamar a setState dentro de un efecto, pero acá es a
  // propósito: localStorage no existe cuando se genera el HTML, así que el
  // primer render tiene que salir vacío en el servidor y en el cliente. Si
  // leyéramos el carrito antes, el HTML y el navegador no coincidirían y React
  // tiraría error de hidratación.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const carritoGuardado = localStorage.getItem(CLAVE_CARRITO);
      if (carritoGuardado) setItems(JSON.parse(carritoGuardado));
      const modoGuardado = localStorage.getItem(CLAVE_MODO);
      if (modoGuardado === "mayorista" || modoGuardado === "minorista") {
        setModoState(modoGuardado);
      }
      const nieveGuardada = localStorage.getItem(CLAVE_NIEVE);
      if (nieveGuardada === "0") {
        setNieveState(false);
      }
      const medidasGuardadas = localStorage.getItem(CLAVE_MEDIDAS);
      if (medidasGuardadas) {
        setMedidasTalles({
          ...MEDIDAS_ESTANDAR_POR_CATEGORIA,
          ...JSON.parse(medidasGuardadas),
        });
      }
      const catsGuardadas = localStorage.getItem(CLAVE_CATS_EXTRA);
      if (catsGuardadas) {
        setCategoriasExtra(JSON.parse(catsGuardadas));
      }
    } catch {
      // localStorage bloqueado o JSON corrupto: arrancamos vacío.
    }
    setListo(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!listo) return;
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
  }, [items, listo]);

  useEffect(() => {
    if (!listo) return;
    localStorage.setItem(CLAVE_MODO, modo);
  }, [modo, listo]);

  useEffect(() => {
    if (!listo) return;
    localStorage.setItem(CLAVE_NIEVE, nieveActiva ? "1" : "0");
  }, [nieveActiva, listo]);

  const setModo = useCallback((nuevo: Modo) => setModoState(nuevo), []);
  const setNieveActiva = useCallback((activa: boolean) => setNieveState(activa), []);
  const abrirCarrito = useCallback(() => setCarritoAbierto(true), []);
  const cerrarCarrito = useCallback(() => setCarritoAbierto(false), []);

  const precioDe = useCallback(
    (producto: Producto) => producto.precioMayorista,
    [],
  );

  const agregar = useCallback((item: ItemCarrito) => {
    setItems((actuales) => {
      const indice = actuales.findIndex((i) => mismaLinea(i, item));
      if (indice === -1) return [...actuales, item];
      const copia = [...actuales];
      copia[indice] = {
        ...copia[indice],
        cantidad: copia[indice].cantidad + item.cantidad,
      };
      return copia;
    });
  }, []);

  const cambiarCantidad = useCallback((indice: number, cantidad: number) => {
    setItems((actuales) =>
      cantidad <= 0
        ? actuales.filter((_, i) => i !== indice)
        : actuales.map((item, i) => (i === indice ? { ...item, cantidad } : item)),
    );
  }, []);

  const quitar = useCallback((indice: number) => {
    setItems((actuales) => actuales.filter((_, i) => i !== indice));
  }, []);

  const vaciar = useCallback(() => setItems([]), []);

  const lineas = useMemo(() => {
    return items.flatMap((item) => {
      const producto = getProducto(item.slug);
      if (!producto) return []; // producto dado de baja después de guardarse
      const unitario = precioDe(producto);
      return [{ ...item, producto, unitario, subtotal: unitario * item.cantidad }];
    });
  }, [items, precioDe]);

  const unidades = useMemo(
    () => lineas.reduce((acc, l) => acc + l.cantidad, 0),
    [lineas],
  );

  const total = useMemo(
    () => lineas.reduce((acc, l) => acc + l.subtotal, 0),
    [lineas],
  );

  const faltanParaMayorista = Math.max(0, MINIMO_MAYORISTA - unidades);

  const agregarCategoriaMedida = useCallback((nombre: string): string | null => {
    const limpio = nombre.trim();
    if (!limpio) return null;
    const id = limpio
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!id) return null;

    setCategoriasExtra((prev) => {
      if (prev.some((c) => c.id === id)) return prev;
      const next = [...prev, { id, nombre: limpio }];
      try {
        localStorage.setItem(CLAVE_CATS_EXTRA, JSON.stringify(next));
      } catch {}
      return next;
    });

    setMedidasTalles((prev) => {
      if (prev[id]) return prev;
      const next = {
        ...prev,
        [id]: FILAS_MEDIDA_BASE.map((f) => ({ ...f })),
      };
      try {
        localStorage.setItem(CLAVE_MEDIDAS, JSON.stringify(next));
      } catch {}
      return next;
    });

    return id;
  }, []);

  const actualizarMedidaTalle = useCallback(
    (
      categoria: string,
      index: number,
      campo: "equivalencia" | "medida",
      valor: string,
    ) => {
      setMedidasTalles((prev) => {
        const lista = [...(prev[categoria] ?? [])];
        if (!lista[index]) return prev;
        lista[index] = { ...lista[index], [campo]: valor };
        const next = { ...prev, [categoria]: lista };
        try {
          localStorage.setItem(CLAVE_MEDIDAS, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [],
  );

  const restaurarMedidasEstandar = useCallback(() => {
    setMedidasTalles(MEDIDAS_ESTANDAR_POR_CATEGORIA);
    setCategoriasExtra([]);
    try {
      localStorage.removeItem(CLAVE_MEDIDAS);
      localStorage.removeItem(CLAVE_CATS_EXTRA);
    } catch {}
  }, []);

  const valor: Tienda = {
    modo,
    setModo,
    items,
    lineas,
    unidades,
    total,
    faltanParaMayorista,
    cumpleMinimo: faltanParaMayorista === 0,
    carritoAbierto,
    abrirCarrito,
    cerrarCarrito,
    nieveActiva,
    setNieveActiva,
    medidasTalles,
    categoriasExtra,
    agregarCategoriaMedida,
    actualizarMedidaTalle,
    restaurarMedidasEstandar,
    precioDe,
    agregar,
    cambiarCantidad,
    quitar,
    vaciar,
    listo,
  };

  return <TiendaContext.Provider value={valor}>{children}</TiendaContext.Provider>;
}

export function useTienda(): Tienda {
  const ctx = useContext(TiendaContext);
  if (!ctx) throw new Error("useTienda debe usarse dentro de <TiendaProvider>");
  return ctx;
}
