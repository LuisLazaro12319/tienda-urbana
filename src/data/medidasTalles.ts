import type { Categoria } from "@/lib/types";

export interface MedidaTalle {
  talle: string;
  equivalencia: string;
  medida: string;
}

export type TablaMedidasPorCategoria = Record<string, MedidaTalle[]>;

export const FILAS_MEDIDA_BASE: MedidaTalle[] = [
  { talle: "S", equivalencia: "1 / I", medida: "55 cm ancho × 70 cm largo" },
  { talle: "M", equivalencia: "2 / II", medida: "58 cm ancho × 73 cm largo" },
  { talle: "L", equivalencia: "3 / III", medida: "61 cm ancho × 76 cm largo" },
  { talle: "XL", equivalencia: "4 / IV", medida: "64 cm ancho × 78 cm largo" },
  { talle: "XXL", equivalencia: "5 / V", medida: "67 cm ancho × 80 cm largo" },
];

export const TALLES_DISPONIBLES = ["S", "M", "L", "XL", "XXL", "1", "2", "3", "4", "5"];

export const MEDIDAS_ESTANDAR_POR_CATEGORIA: TablaMedidasPorCategoria = {
  buzos: [
    { talle: "S", equivalencia: "1 / I", medida: "56 cm ancho × 68 cm largo" },
    { talle: "M", equivalencia: "2 / II", medida: "59 cm ancho × 71 cm largo" },
    { talle: "L", equivalencia: "3 / III", medida: "62 cm ancho × 74 cm largo" },
    { talle: "XL", equivalencia: "4 / IV", medida: "65 cm ancho × 77 cm largo" },
    { talle: "XXL", equivalencia: "5 / V", medida: "68 cm ancho × 79 cm largo" },
  ],
  hoodies: [
    { talle: "S", equivalencia: "1 / I", medida: "57 cm ancho × 69 cm largo" },
    { talle: "M", equivalencia: "2 / II", medida: "60 cm ancho × 72 cm largo" },
    { talle: "L", equivalencia: "3 / III", medida: "63 cm ancho × 75 cm largo" },
    { talle: "XL", equivalencia: "4 / IV", medida: "66 cm ancho × 78 cm largo" },
    { talle: "XXL", equivalencia: "5 / V", medida: "69 cm ancho × 80 cm largo" },
  ],
  sweaters: [
    { talle: "S", equivalencia: "1 / I", medida: "53 cm ancho × 67 cm largo" },
    { talle: "M", equivalencia: "2 / II", medida: "56 cm ancho × 70 cm largo" },
    { talle: "L", equivalencia: "3 / III", medida: "59 cm ancho × 73 cm largo" },
    { talle: "XL", equivalencia: "4 / IV", medida: "62 cm ancho × 76 cm largo" },
    { talle: "XXL", equivalencia: "5 / V", medida: "65 cm ancho × 78 cm largo" },
  ],
  remeras: [
    { talle: "S", equivalencia: "1 / I", medida: "52 cm ancho × 70 cm largo" },
    { talle: "M", equivalencia: "2 / II", medida: "55 cm ancho × 73 cm largo" },
    { talle: "L", equivalencia: "3 / III", medida: "58 cm ancho × 76 cm largo" },
    { talle: "XL", equivalencia: "4 / IV", medida: "61 cm ancho × 78 cm largo" },
    { talle: "XXL", equivalencia: "5 / V", medida: "64 cm ancho × 80 cm largo" },
  ],
  pantalones: [
    { talle: "S", equivalencia: "38 / 40", medida: "38 cm cintura × 98 cm largo" },
    { talle: "M", equivalencia: "42", medida: "40 cm cintura × 100 cm largo" },
    { talle: "L", equivalencia: "44", medida: "42 cm cintura × 102 cm largo" },
    { talle: "XL", equivalencia: "46", medida: "44 cm cintura × 104 cm largo" },
    { talle: "XXL", equivalencia: "48 / 50", medida: "46 cm cintura × 106 cm largo" },
  ],
  accesorios: [
    { talle: "S", equivalencia: "1 / I", medida: "Talle chico estándar" },
    { talle: "M", equivalencia: "2 / II", medida: "Talle mediano estándar" },
    { talle: "L", equivalencia: "3 / III", medida: "Talle grande estándar" },
    { talle: "XL", equivalencia: "4 / IV", medida: "Talle extra grande" },
    { talle: "XXL", equivalencia: "5 / V", medida: "Talle especial" },
  ],
};

const MAPA_NUMERO_A_LETRA: Record<string, string> = {
  "1": "S",
  "2": "M",
  "3": "L",
  "4": "XL",
  "5": "XXL",
  I: "S",
  II: "M",
  III: "L",
  IV: "XL",
  V: "XXL",
};

export function buscarMedidaDeTalle(
  tabla: TablaMedidasPorCategoria,
  categoria: string,
  talle: string,
): MedidaTalle | undefined {
  const lista = tabla[categoria] ?? [];
  const norm = talle.trim().toUpperCase();
  const buscado = MAPA_NUMERO_A_LETRA[norm] ?? norm;
  return lista.find((m) => m.talle.toUpperCase() === buscado);
}
