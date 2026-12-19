/**
 * Configuración de la marca y de los canales de venta.
 *
 * ⚠️ DEMO: los dos números de WhatsApp apuntan al número de Luis para poder
 * probar el flujo sin molestar al dueño. Antes de publicar hay que reemplazar
 * MAYORISTA y MINORISTA por los números reales de Tapias.Arg
 * (los que están en los links de la bio de Instagram).
 *
 * Formato: código de país + área sin el 0 + 9 + número sin el 15.
 * Ej: 11 5619-9449  ->  5491156199449
 */
export const WHATSAPP = {
  minorista: "5491156199449",
  mayorista: "5491156199449",
} as const;

/** El mismo número que WHATSAPP.mayorista, escrito para mostrar en pantalla. */
export const TEL_MAYORISTA_VISIBLE = "+54 9 11 5619-9449";

export const MARCA = {
  nombre: "TIENDA",
  tagline: "Indumentaria urbana · Moda oversize & streetwear",
  descripcion:
    "Indumentaria urbana y moda oversize de calidad premium, con envíos a todo el país y pedidos directos por WhatsApp.",
  ubicacion: "Buenos Aires, Argentina",
  direccion: "Showroom Centro · Envíos a todo el país",
  instagram: "https://www.instagram.com/",
  facebook: "https://www.facebook.com/",
  email: "ventas@tienda-demo.com.ar",
} as const;

/** Cantidad mínima de prendas para acceder a precios mayoristas. */
export const MINIMO_MAYORISTA = 10;

/**
 * Imágenes de fondo (en /public) detrás de algunas secciones. Vacío = sin
 * fondo. El dueño las cambia desde el panel > Inicio de la web.
 */
export const FONDOS = {
  destacados: "",
  productos: "",
  compras: "",
} as const;

/**
 * Promos / ofertas del carrusel del inicio. El dueño sube los banners desde
 * el panel. Si hay más de uno, rotan solos; al tocar uno lleva a la categoría
 * Ofertas. Vacío = no se muestra la sección.
 */
export const PROMOS: { imagen: string; titulo: string; link: string }[] = [
  { imagen: "promos/promo-tapias.png", titulo: "Ofertas hasta 50% OFF", link: "/productos?ver=ofertas" },
];

/**
 * Subcarpeta desde la que se sirve el sitio ("/tapias-web" en GitHub Pages,
 * vacío en local y con dominio propio). La define el workflow de deploy.
 *
 * Hace falta para las imágenes de /public: next/image con `unoptimized` NO
 * agrega el basePath solo, así que hay que anteponerlo a mano.
 *
 * Tiene que empezar con NEXT_PUBLIC_ para que Next la incluya también en el
 * código que corre en el navegador.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * URL pública del sitio. La necesitan las etiquetas de compartir (WhatsApp,
 * Google) porque exigen direcciones absolutas.
 * El día que haya dominio propio, esto pasa a "https://tapias.com.ar".
 */
export const SITIO =
  process.env.NEXT_PUBLIC_SITIO ?? "http://localhost:3000";
