import type { Categoria, Producto } from "@/lib/types";

const TALLES = ["S", "M", "L", "XL", "XXL"];

const NEGRO = { nombre: "Negro", hex: "#1c1c1c" };
const BLANCO = { nombre: "Blanco", hex: "#f1f0ec" };
const GRIS = { nombre: "Gris melange", hex: "#8f9490" };
const AZUL = { nombre: "Azul marino", hex: "#2e3a52" };
const ARENA = { nombre: "Arena", hex: "#c8b89a" };
const MILITAR = { nombre: "Verde militar", hex: "#4b5340" };

export const productos: Producto[] = [
  {
    slug: "buzo-oversize",
    nombre: "Buzo Oversize",
    categoria: "buzos",
    descripcion:
      "Buzo de frisa de corte oversize, cuello redondo. Abrigado y con caída urbana, la prenda estrella de la temporada.",
    detalle: "Frisa peinada 400gr · 80% algodón / 20% poliéster · Corte oversize",
    precioMinorista: 33000,
    precioMayorista: 20000,
    talles: TALLES,
    colores: [NEGRO, GRIS, ARENA, AZUL],
    destacado: true,
    foto: true,
  },
  {
    slug: "canguro-capucha",
    nombre: "Canguro con Capucha",
    categoria: "hoodies",
    descripcion:
      "Canguro con capucha doble tela y bolsillo delantero. Silueta relajada, ideal para todos los días.",
    detalle: "Frisa peinada 420gr · Capucha doble tela · Puño y cintura elastizados",
    precioMinorista: 39000,
    precioMayorista: 24000,
    talles: TALLES,
    colores: [NEGRO, GRIS, MILITAR, BLANCO],
    destacado: true,
    foto: true,
  },
  {
    slug: "remera-oversize",
    nombre: "Remera Oversize",
    categoria: "remeras",
    descripcion:
      "Remera de algodón peinado, corte oversize y hombro caído. Base perfecta para cualquier look urbano.",
    detalle: "Algodón peinado 24/1 · Cuello reforzado · Corte oversize",
    precioMinorista: 17000,
    precioMayorista: 10000,
    talles: TALLES,
    colores: [BLANCO, NEGRO, ARENA, MILITAR],
    destacado: true,
    foto: true,
  },
  {
    slug: "jogging-frisa",
    nombre: "Jogging de Frisa",
    categoria: "pantalones",
    descripcion:
      "Jogging de frisa con cintura elastizada, cordón y puño. Cómodo, abrigado y con calce moderno.",
    detalle: "Frisa peinada 350gr · Cintura elastizada · Bolsillos laterales",
    precioMinorista: 30000,
    precioMayorista: 18000,
    talles: TALLES,
    colores: [NEGRO, GRIS, AZUL],
    destacado: true,
    foto: true,
  },
  {
    slug: "campera-rompeviento",
    nombre: "Campera Rompeviento",
    categoria: "hoodies",
    descripcion:
      "Rompeviento liviano con capucha y cierre completo. Repele el agua y se guarda en su propio bolsillo.",
    detalle: "Poliéster ripstop · Capucha ajustable · Cierre completo",
    precioMinorista: 42000,
    precioMayorista: 26000,
    talles: TALLES,
    colores: [NEGRO, AZUL, MILITAR],
    oferta: true,
    foto: true,
  },
  {
    slug: "camisa-manga-larga",
    nombre: "Camisa Manga Larga",
    categoria: "sweaters",
    descripcion:
      "Camisa de gabardina con corte regular. Prolija para salir y resistente para el uso diario.",
    detalle: "Gabardina de algodón · Botones reforzados · Corte regular",
    precioMinorista: 28000,
    precioMayorista: 17000,
    talles: TALLES,
    colores: [NEGRO, ARENA, AZUL, BLANCO],
    foto: true,
  },
];

export const CATEGORIAS: { id: Categoria; nombre: string }[] = [
  { id: "buzos", nombre: "Buzos" },
  { id: "hoodies", nombre: "Camperas y Canguros" },
  { id: "sweaters", nombre: "Camisas" },
  { id: "pantalones", nombre: "Pantalones" },
  { id: "remeras", nombre: "Remeras" },
];

export function getProducto(slug: string): Producto | undefined {
  return productos.find((p) => p.slug === slug);
}
