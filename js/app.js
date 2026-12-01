const SUPABASE_URL = "https://lajoyglzrlbmvmifwlva.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable__p2q82H5KIuTDQaHqnoW4w_mijSt1RT";
const BASE_PATH = window.location.pathname.startsWith("/sorelle") ? "/sorelle" : "";
const supabaseUrlValida = (() => {
  try {
    return new URL(SUPABASE_URL).protocol === "https:";
  } catch (error) {
    return false;
  }
})();
const supabaseConfigurado = supabaseUrlValida
  && SUPABASE_URL !== "PEGA_AQUI_TU_SUPABASE_URL"
  && SUPABASE_ANON_KEY !== "PEGA_AQUI_TU_SUPABASE_ANON_KEY"
  && typeof window.supabase?.createClient === "function";
const supabaseClient = supabaseConfigurado
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
const IMAGEN_RESPALDO = "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 600 800%27%3E%3Crect width=%27600%27 height=%27800%27 fill=%27%23F0EDE6%27/%3E%3Cpath d=%27M180 800c18-168 39-289 75-371l-51-93 56-46 40 56 40-56 56 46-51 93c36 82 57 203 75 371%27 fill=%27none%27 stroke=%27%23C5A059%27 stroke-width=%273%27 opacity=%27.6%27/%3E%3Ctext x=%27300%27 y=%27720%27 text-anchor=%27middle%27 fill=%27%231C1C1C%27 font-family=%27Georgia,serif%27 font-size=%2728%27 letter-spacing=%278%27%3ESORELLE%3C/text%3E%3C/svg%3E";
const LIMITE_PRODUCTOS_CATALOGO = 16;
const FEATURED_AUTOPLAY_MS = 3500;
const MAX_IMAGE_FILE_SIZE = 2 * 1024 * 1024;
let sesionAdmin = null;
let sesionSupabaseVerificada = false;
let avisoAdminSupabase = "";
let avisoCatalogoSupabase = "";
let catalogoSupabaseVacio = false;
let inicializacionCatalogoEnCurso = false;

function crearProducto(datos) {
  const codigo = "SR-" + String(datos.id).padStart(3, "0");
  return {
    id: datos.id,
    ref: codigo,
    nombre: datos.nombre,
    categoria: datos.categoria,
    audiencia: datos.audiencia,
    colorNombre: datos.colorNombre,
    colorHex: datos.colorHex,
    precio: datos.precio,
    etiqueta: datos.etiqueta,
    disponibilidad: datos.disponibilidad || "Disponible",
    tallas: datos.tallas,
    tallasAgotadas: [],
    material: datos.material,
    fit: datos.fit,
    stock: true,
    imagenes: ["img/" + datos.id + ".jfif"],
    detalles: [datos.descripcion],
    cuidados: [datos.cuidados],
    especificaciones: {
      "Referencia": codigo,
      "Material": datos.material,
      "Ajuste": datos.fit,
      "Categoría": datos.categoria === "camisas" ? "Camisa / Blusa" : datos.categoria === "vestidos" ? "Vestido" : "Conjunto",
      "Público": datos.audiencia === "hombre" ? "Hombre" : "Mujer"
    }
  };
}

const productosIniciales = [
  { id: 1, nombre: "Camisa Lino Verde Esmeralda", categoria: "camisas", audiencia: "hombre", colorNombre: "Verde esmeralda", colorHex: "#167A60", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, color verde esmeralda." },
  { id: 2, nombre: "Camisa Lino Arena", categoria: "camisas", audiencia: "hombre", colorNombre: "Arena", colorHex: "#D8C6A5", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, tono arena." },
  { id: 3, nombre: "Camisa Lino Amarillo Pastel", categoria: "camisas", audiencia: "hombre", colorNombre: "Amarillo pastel", colorHex: "#F2DF9B", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, color amarillo pastel." },
  { id: 4, nombre: "Camisa Lino Negro Clásico", categoria: "camisas", audiencia: "hombre", colorNombre: "Negro clásico", colorHex: "#1C1C1C", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, color negro clásico." },
  { id: 5, nombre: "Camisa Lino Terracota", categoria: "camisas", audiencia: "hombre", colorNombre: "Terracota", colorHex: "#B7654F", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, tono terracota." },
  { id: 6, nombre: "Camisa Lino Blanco Cartagena", categoria: "camisas", audiencia: "hombre", colorNombre: "Blanco Cartagena", colorHex: "#FAF9F6", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, blanco Cartagena." },
  { id: 7, nombre: "Camisa Lino Azul Cielo", categoria: "camisas", audiencia: "hombre", colorNombre: "Azul cielo", colorHex: "#A7C6DA", material: "Mezcla de lino y algodón transpirable", fit: "Corte regular / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa para hombre en lino y algodón, color azul cielo." },
  { id: 8, nombre: "Conjunto Blusa Negra y Pantalón Estampado", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Negro y estampado", colorHex: "#1C1C1C", material: "Chalis ligero estampado y tela suave en blusa", fit: "Corte relajado / fluido", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Conjunto femenino con blusa negra y pantalón estampado." },
  { id: 9, nombre: "Conjunto Casual Blanco y Short Floral", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Blanco y floral", colorHex: "#FAF9F6", material: "Algodón suave con short floral ligero", fit: "Corte casual / cómodo", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Conjunto casual femenino blanco con short floral." },
  { id: 10, nombre: "Blusa Blanca Minimalista", categoria: "camisas", audiencia: "mujer", colorNombre: "Blanco", colorHex: "#FAF9F6", material: "Algodón suave de tacto ligero", fit: "Corte regular / minimalista", tallas: ["XS", "S", "M", "L"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar del revés.", descripcion: "Blusa femenina blanca de estilo minimalista." },
  { id: 11, nombre: "Blusa Tropical Hojas Verdes", categoria: "camisas", audiencia: "mujer", colorNombre: "Estampado de hojas verdes", colorHex: "#507A57", material: "Chalis ligero con estampado tropical", fit: "Corte fluido / fresco", tallas: ["XS", "S", "M", "L"], cuidados: "Lavar a mano con agua fría, no retorcer y secar a la sombra.", descripcion: "Blusa femenina con estampado tropical de hojas verdes." },
  { id: 12, nombre: "Blusa Sin Mangas Azul Celeste", categoria: "camisas", audiencia: "mujer", colorNombre: "Azul celeste", colorHex: "#A8D4E5", material: "Algodón suave y liviano", fit: "Corte sin mangas / regular", tallas: ["XS", "S", "M", "L"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar del revés.", descripcion: "Blusa femenina sin mangas en color azul celeste." },
  { id: 13, nombre: "Conjunto Lino Gris Claro", categoria: "conjuntos", audiencia: "hombre", colorNombre: "Gris claro", colorHex: "#D1D1D1", material: "Lino transpirable", fit: "Corte regular / relajado", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Conjunto masculino de verano en lino, color gris claro." },
  { id: 14, nombre: "Conjunto Blanco Playa Cartagena", categoria: "conjuntos", audiencia: "hombre", colorNombre: "Blanco", colorHex: "#FAF9F6", material: "Algodón liviano de tacto suave", fit: "Corte relajado / ideal para clima cálido", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Conjunto masculino blanco de verano, ideal para la playa en Cartagena." },
  { id: 15, nombre: "Conjunto Negro y Short Estampado", categoria: "conjuntos", audiencia: "hombre", colorNombre: "Negro y estampado", colorHex: "#1C1C1C", material: "Algodón suave y tela estampada liviana", fit: "Corte relajado / fresco", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Conjunto masculino de verano con prenda negra y short estampado." },
  { id: 16, nombre: "Conjunto Negro y Short Estampado Gris", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Negro y gris estampado", colorHex: "#292929", precio: 159900, etiqueta: "NEW", material: "Tejido suave y short estampado ligero (composición por confirmar)", fit: "Corte casual / cómodo", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Un conjunto de aire urbano que combina una camiseta negra de líneas limpias con un short gris estampado. Una propuesta cómoda para paseos y días relajados." },
  { id: 17, nombre: "Vestido Midi Estampado Botánico Azul", categoria: "vestidos", audiencia: "mujer", colorNombre: "Azul y blanco botánico", colorHex: "#426A9A", precio: 219900, etiqueta: "NEW", material: "Tejido liviano estampado (composición por confirmar)", fit: "Largo midi / silueta fluida", tallas: ["XS", "S", "M", "L"], cuidados: "Lavar a mano con agua fría, no retorcer y secar a la sombra.", descripcion: "Vestido midi de estampado botánico azul y blanco, con caída fluida y movimiento. Una pieza protagonista para una salida de día o una ocasión especial." },
  { id: 18, nombre: "Conjunto Lino Arena Camisa y Short", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Arena", colorHex: "#C9B89D", precio: 199900, etiqueta: "NEW", material: "Lino liviano (composición por confirmar)", fit: "Corte relajado / fresco", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Conjunto en tono arena compuesto por camisa de botones y short coordinado. Su silueta relajada aporta un estilo natural y fresco para el clima cálido." },
  { id: 19, nombre: "Conjunto Crop Top Blanco Cruzado y Short Floral", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Blanco y floral", colorHex: "#F7F5F0", precio: 169900, etiqueta: "NEW", material: "Tejido ligero con short estampado (composición por confirmar)", fit: "Top cruzado / short de corte cómodo", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Crop top blanco cruzado con short floral a juego, una combinación luminosa y femenina para disfrutar los días soleados con comodidad." },
  { id: 20, nombre: "Conjunto Lino Beige Manga Sisa y Short", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Beige", colorHex: "#D6C6AA", precio: 189900, etiqueta: "NEW", material: "Lino liviano (composición por confirmar)", fit: "Blusa manga sisa / short relajado", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Conjunto beige de inspiración natural con blusa de manga sisa y short coordinado. Una silueta fresca y versátil para llevar durante el día." },
  { id: 21, nombre: "Conjunto Blusa Estampado Tropical Negro y Short Arena", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Negro estampado y arena", colorHex: "#292929", precio: 169900, etiqueta: "NEW", material: "Tejido liviano estampado y short ligero (composición por confirmar)", fit: "Blusa fluida / short de corte relajado", tallas: ["S", "M", "L"], cuidados: "Lavar a mano con agua fría, separar colores y secar a la sombra.", descripcion: "Blusa de estampado tropical en tonos oscuros acompañada de short arena. El contraste de color crea un conjunto fácil de combinar y pensado para el clima cálido." },
  { id: 22, nombre: "Vestido Corto Cruzado Estampado Floral Azul y Blanco", categoria: "vestidos", audiencia: "mujer", colorNombre: "Azul y blanco floral", colorHex: "#4F79A6", precio: 199900, etiqueta: "NEW", material: "Tejido ligero estampado (composición por confirmar)", fit: "Corte corto / escote cruzado", tallas: ["XS", "S", "M", "L"], cuidados: "Lavar a mano con agua fría, no retorcer y secar a la sombra.", descripcion: "Vestido corto cruzado con estampado floral azul y blanco. Su diseño envolvente y liviano aporta un toque alegre para planes de día y escapadas." },
  { id: 23, nombre: "Vestido Corto Cruzado Estampado Tropical Turquesa", categoria: "vestidos", audiencia: "mujer", colorNombre: "Turquesa estampado", colorHex: "#2A9BA4", precio: 199900, etiqueta: "NEW", material: "Tejido ligero estampado (composición por confirmar)", fit: "Corte corto / escote cruzado", tallas: ["XS", "S", "M", "L"], cuidados: "Lavar a mano con agua fría, no retorcer y secar a la sombra.", descripcion: "Vestido corto cruzado con estampado tropical en tonos turquesa y azul. Una pieza fresca y vibrante que destaca por su silueta femenina y fácil de llevar." },
  { id: 24, nombre: "Camisa Manga Corta Blanca con Hojas Azul Marino", categoria: "camisas", audiencia: "hombre", colorNombre: "Blanco y azul marino", colorHex: "#F7F5F0", precio: 169900, material: "Tejido estampado ligero (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camisa blanca de manga corta con estampado de hojas azul marino. Una prenda fresca que suma un acento tropical a los looks de verano." },
  { id: 25, nombre: "Camisa Lino Manga Corta Azul Claro Texturizado", categoria: "camisas", audiencia: "hombre", colorNombre: "Azul claro", colorHex: "#9CBBCB", precio: 189900, etiqueta: "NEW", material: "Lino liviano texturizado (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Camisa azul claro de manga corta con textura sutil y apariencia relajada. Un básico versátil para combinar con prendas claras o tonos neutros." },
  { id: 26, nombre: "Camisa Estampado Tropical Agua Marina", categoria: "camisas", audiencia: "hombre", colorNombre: "Agua marina", colorHex: "#44A9A4", precio: 159900, material: "Tejido estampado ligero (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camisa de manga corta en tono agua marina con un estampado floral tropical. Una opción fresca para aportar color a los looks de fin de semana." },
  { id: 27, nombre: "Camisa Estampado Monocromático Blanco y Negro", categoria: "camisas", audiencia: "hombre", colorNombre: "Blanco y negro", colorHex: "#F7F5F0", precio: 159900, material: "Tejido estampado ligero (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camisa de manga corta con estampado monocromático de alto contraste. Su diseño gráfico combina fácilmente con pantalones y shorts neutros." },
  { id: 28, nombre: "Camisa Estampado Hojas Azul Noche", categoria: "camisas", audiencia: "hombre", colorNombre: "Azul noche", colorHex: "#263B59", precio: 159900, material: "Tejido estampado ligero (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camisa azul noche con estampado de hojas en tonos coordinados. Una pieza tropical de paleta profunda para un estilo relajado y cuidado." },
  { id: 29, nombre: "Camisa Estampado Floral Celeste y Arena", categoria: "camisas", audiencia: "hombre", colorNombre: "Celeste y arena", colorHex: "#A7C6DA", precio: 159900, material: "Tejido estampado ligero (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camisa de manga corta con pequeños motivos florales en tonos celeste y arena. Una combinación suave que funciona tanto con denim como con prendas claras." },
  { id: 30, nombre: "Camisa Estampado Tropical Verde Oliva", categoria: "camisas", audiencia: "hombre", colorNombre: "Verde oliva", colorHex: "#66714A", precio: 159900, material: "Tejido estampado ligero (composición por confirmar)", fit: "Corte regular / manga corta", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camisa verde oliva con estampado de hojas tropicales y botones al frente. Su tono natural aporta personalidad sin perder versatilidad." },
  { id: 31, nombre: "Camisa Guayabera Lino Blanco Clásico", categoria: "camisas", audiencia: "hombre", colorNombre: "Blanco", colorHex: "#F7F5F0", precio: 229900, etiqueta: "NEW", material: "Lino liviano (composición por confirmar)", fit: "Corte regular / guayabera clásica", tallas: ["S", "M", "L", "XL"], cuidados: "Lavar a mano con agua fría, secar a la sombra y planchar a temperatura baja.", descripcion: "Guayabera blanca de inspiración clásica con detalles verticales y bolsillos al frente. Una pieza fresca y atemporal para ocasiones especiales o días cálidos." },
  { id: 32, nombre: "Conjunto Camiseta Blanca Básica y Short Negro", categoria: "conjuntos", audiencia: "mujer", colorNombre: "Blanco y negro", colorHex: "#F7F5F0", precio: 149900, material: "Tejido suave y short ligero (composición por confirmar)", fit: "Camiseta regular / short cómodo", tallas: ["S", "M", "L"], cuidados: "Lavar con agua fría, separar colores y secar a la sombra.", descripcion: "Camiseta blanca básica combinada con short negro de silueta cómoda. Un conjunto práctico y fácil de combinar para planes casuales." }
].map(crearProducto);

function esImagenAdmitida(imagen) {
  if (typeof imagen !== "string") return false;
  if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(imagen)) return true;
  if (/^\/?img\/[a-z0-9._-]+$/i.test(imagen) && !imagen.includes("..")) return true;
  try {
    return new URL(imagen).protocol === "https:";
  } catch (error) {
    return false;
  }
}

function normalizarProductoPersistido(producto) {
  if (!producto || !Number.isInteger(Number(producto.id)) || !String(producto.nombre || "").trim()) {
    throw new TypeError("El catálogo guardado contiene una prenda inválida.");
  }
  if (!["camisas", "conjuntos", "vestidos"].includes(producto.categoria)) {
    throw new TypeError(`La categoría guardada no es válida para el producto ${producto.id}.`);
  }
  if (!["hombre", "mujer"].includes(producto.audiencia)) {
    throw new TypeError(`El público guardado no es válido para el producto ${producto.id}.`);
  }

  const imagenes = Array.isArray(producto.imagenes)
    ? producto.imagenes.filter(esImagenAdmitida)
    : [];
  let disponibilidad = ["Disponible", "Agotado", "Consultar"].includes(producto.disponibilidad)
    ? producto.disponibilidad
    : "Disponible";
  const detalles = Array.isArray(producto.detalles)
    ? producto.detalles.map(String)
    : [String(producto.descripcion || "")];
  const productoInicial = productosIniciales.find((item) => item.id === Number(producto.id));
  const tallasGuardadas = Array.isArray(producto.tallas) ? producto.tallas.map(String) : null;
  const tallas = tallasGuardadas?.length ? tallasGuardadas : (productoInicial?.tallas || []);
  const refGuardada = String(producto.ref || "");
  const refAnteriorGenerada = /^REF:\s*SR-2\d{2}$/i.test(refGuardada);
  const ref = refAnteriorGenerada && productoInicial
    ? productoInicial.ref
    : refGuardada.replace(/^REF:\s*/i, "") || productoInicial?.ref || `SR-${String(Number(producto.id)).padStart(3, "0")}`;
  const material = String(producto.material || productoInicial?.material || "Material por confirmar");
  const fit = String(producto.fit || productoInicial?.fit || "Corte por confirmar");
  const cuidadosGuardados = Array.isArray(producto.cuidados) ? producto.cuidados.map(String) : [];
  const cuidadoAnteriorGenerico = "Consulta por WhatsApp las instrucciones de cuidado indicadas en la etiqueta de esta prenda.";
  const cuidados = cuidadosGuardados.length && !(cuidadosGuardados.length === 1 && cuidadosGuardados[0] === cuidadoAnteriorGenerico)
    ? cuidadosGuardados
    : (productoInicial?.cuidados || ["Consultar cuidados en la etiqueta de la prenda."]);
  const stock = typeof producto.stock === "boolean"
    ? producto.stock
    : disponibilidad !== "Agotado";
  if (!stock) disponibilidad = "Agotado";
  const tallasAgotadas = Array.isArray(producto.tallasAgotadas)
    ? producto.tallasAgotadas.map(String).filter((talla) => tallas.includes(talla))
    : [];

  return {
    ...producto,
    id: Number(producto.id),
    ref,
    nombre: String(producto.nombre).trim(),
    categoria: producto.categoria,
    audiencia: producto.audiencia,
    colorNombre: String(producto.colorNombre || "Consultar"),
    colorHex: /^#[0-9A-Fa-f]{6}$/.test(producto.colorHex) ? producto.colorHex : "#C5A059",
    disponibilidad,
    tallas,
    tallasAgotadas,
    material,
    fit,
    stock,
    imagenes: imagenes.length ? imagenes : [IMAGEN_RESPALDO],
    detalles,
    cuidados,
    especificaciones: producto.especificaciones && typeof producto.especificaciones === "object"
      ? { ...producto.especificaciones, Referencia: ref, Material: material, Ajuste: fit }
      : { Referencia: ref, Material: material, Ajuste: fit }
  };
}

function tieneStockDisponible(producto) {
  return producto.stock && (
    !producto.tallas.length ||
    producto.tallas.some((talla) => !producto.tallasAgotadas.includes(talla))
  );
}

function productoDesdeSupabase(fila) {
  const detalles = Array.isArray(fila.detalles)
    ? fila.detalles
    : [String(fila.detalles || fila.descripcion || "")];
  const cuidados = Array.isArray(fila.cuidados)
    ? fila.cuidados
    : fila.cuidados ? [fila.cuidados] : [];
  return normalizarProductoPersistido({
    ...fila,
    id: Number(fila.id),
    precio: fila.precio === null || fila.precio === undefined ? undefined : Number(fila.precio),
    precioAnterior: fila.precio_anterior ?? fila.precioAnterior,
    colorNombre: fila.color_nombre ?? fila.colorNombre,
    colorHex: fila.color_hex ?? fila.colorHex,
    tallasAgotadas: fila.tallas_agotadas ?? fila.tallasAgotadas,
    detalles,
    cuidados
  });
}

function productoParaSupabase(producto) {
  return {
    id: producto.id,
    ref: producto.ref,
    nombre: producto.nombre,
    categoria: producto.categoria,
    audiencia: producto.audiencia,
    color_nombre: producto.colorNombre,
    color_hex: producto.colorHex,
    precio: Number.isFinite(producto.precio) ? producto.precio : null,
    precio_anterior: Number.isFinite(producto.precioAnterior) ? producto.precioAnterior : null,
    etiqueta: producto.etiqueta || null,
    disponibilidad: producto.disponibilidad,
    tallas: producto.tallas,
    tallas_agotadas: producto.tallasAgotadas,
    material: producto.material,
    fit: producto.fit,
    stock: producto.stock,
    imagenes: producto.imagenes,
    detalles: producto.detalles,
    cuidados: producto.cuidados,
    especificaciones: producto.especificaciones
  };
}

function obtenerMensajeErrorSupabase(error, mensaje) {
  console.error(mensaje, error);
  return mensaje;
}

function sesionAdminActiva() {
  return Boolean(sesionAdmin);
}

async function cargarProductosSupabase() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient
      .from("productos")
      .select("*")
      .order("id", { ascending: true });
    if (error) throw error;
    if (!Array.isArray(data)) throw new TypeError("La respuesta de Supabase no contiene una lista de productos.");
    catalogoSupabaseVacio = data.length === 0;
    productos = catalogoSupabaseVacio
      ? productosIniciales
      : data.map(productoDesdeSupabase);
    avisoCatalogoSupabase = "";
    renderizarRuta();
    if (catalogoSupabaseVacio && sesionAdminActiva() && obtenerRuta().tipo === "admin") {
      void poblarCatalogoInicialSupabase();
    }
  } catch (errorNormalizacion) {
    avisoCatalogoSupabase = obtenerMensajeErrorSupabase(
      errorNormalizacion,
      "Supabase devolvió productos con datos inválidos. Revisa las columnas y valores de la tabla productos."
    );
    renderizarRuta();
  }
}

async function poblarCatalogoInicialSupabase() {
  if (!supabaseClient || !sesionAdminActiva() || !catalogoSupabaseVacio || inicializacionCatalogoEnCurso) return;
  inicializacionCatalogoEnCurso = true;
  try {
    const { data, error } = await supabaseClient
      .from("productos")
      .insert(productosIniciales.map(productoParaSupabase))
      .select();
    if (error) throw error;
    if (!Array.isArray(data) || data.length !== productosIniciales.length) {
      throw new Error("Supabase no confirmó la inserción completa del catálogo inicial.");
    }
    productos = data.map(productoDesdeSupabase).sort((a, b) => a.id - b.id);
    catalogoSupabaseVacio = false;
    avisoCatalogoSupabase = "";
    avisoAdminSupabase = "";
    renderizarRuta();
  } catch (error) {
    avisoAdminSupabase = obtenerMensajeErrorSupabase(
      error,
      "No se pudieron insertar las prendas iniciales. Comprueba los permisos y las políticas RLS de la tabla productos."
    );
    mostrarMensajeAdmin(avisoAdminSupabase, true);
  } finally {
    inicializacionCatalogoEnCurso = false;
  }
}

async function verificarSesionSupabase() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    sesionAdmin = data.session;
    avisoAdminSupabase = "";
  } catch (error) {
    avisoAdminSupabase = obtenerMensajeErrorSupabase(error, "No se pudo verificar la sesión de administración.");
  } finally {
    sesionSupabaseVerificada = true;
  }
  if (obtenerRuta().tipo === "admin") renderizarRuta();
  if (sesionAdminActiva() && obtenerRuta().tipo === "admin") {
    void poblarCatalogoInicialSupabase();
  }
}

let productos = productosIniciales;

const categorias = [
  { slug: "todos", nombre: "Todos" },
  { slug: "hombre", nombre: "Hombre" },
  { slug: "mujer", nombre: "Mujer" },
  { slug: "camisas", nombre: "Camisas" },
  { slug: "conjuntos", nombre: "Conjuntos" },
  { slug: "vestidos", nombre: "Vestidos" }
];
const tallasDisponibles = [];
const app = document.querySelector("#app");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#primary-links");
let catalogState = {
  categoria: "todos",
  busqueda: "",
  talla: "",
  ordenar: "destacados",
  mostrarTodos: false,
  columnas: 4
};
let adminState = { busqueda: "" };
let featuredCarouselCleanup = null;
let selectedProductSize = "";
let galleryTouch = null;
let galleryDrag = null;
let archivoImagenAdmin = null;
let urlVistaPreviaImagenAdmin = "";

function crearSlug(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[æÆ]/g, "ae")
    .replace(/[œŒ]/g, "oe")
    .replace(/[ß]/g, "ss")
    .replace(/[øØ]/g, "o")
    .replace(/[łŁ]/g, "l")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escaparHtml(valor) {
  const entidades = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  return String(valor).replace(/[&<>"']/g, (caracter) => entidades[caracter]);
}

function atributosRespaldoImagen() {
  return `onerror="this.onerror=null;this.src='${IMAGEN_RESPALDO}'"`;
}

function construirRutaApp(ruta) {
  let pathname = String(ruta || "/");
  if (BASE_PATH && (pathname === BASE_PATH || pathname.startsWith(`${BASE_PATH}/`))) {
    pathname = pathname.slice(BASE_PATH.length) || "/";
  }
  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  return `${BASE_PATH}${pathname === "/" ? "/" : pathname}`;
}

function actualizarEnlacesInternos() {
  document.querySelectorAll('a[data-link][href]').forEach((enlace) => {
    const url = new URL(enlace.getAttribute("href"), window.location.origin);
    if (url.origin !== window.location.origin) return;
    enlace.setAttribute(
      "href",
      `${construirRutaApp(url.pathname)}${url.search}${url.hash}`
    );
  });
}

function obtenerRutaImagen(imagen) {
  const valor = String(imagen || "");
  if (/^(?:https?:|data:)/i.test(valor)) return valor;
  const sinBase = BASE_PATH && (valor === BASE_PATH || valor.startsWith(`${BASE_PATH}/`))
    ? valor.slice(BASE_PATH.length)
    : valor;
  const ruta = sinBase.replace(/^\/+/, "");
  return ruta.startsWith("img/")
    ? `${BASE_PATH}/${ruta}`
    : valor.startsWith("/")
      ? `${BASE_PATH}${valor}`
      : `${BASE_PATH}/${ruta}`;
}

function obtenerSlug(producto) {
  return crearSlug(producto.nombre);
}

function obtenerCategoriaNombre(slug) {
  return categorias.find((categoria) => categoria.slug === slug)?.nombre || slug;
}

function formatoPrecio(precio) {
  return `$ ${new Intl.NumberFormat("es-CO").format(precio)} COP`;
}

function obtenerUrlProducto(producto) {
  return `${window.location.origin}${construirRutaApp(`/producto/${obtenerSlug(producto)}`)}`;
}

function crearUrlWhatsApp(producto, talla = "", consultaTalla = false) {
  const precio = Number.isFinite(producto.precio) ? formatoPrecio(producto.precio) : "por confirmar";
  const mensaje = consultaTalla
    ? `Hola Casa de modas SORELLE, quisiera consultar el precio y las tallas disponibles para ${producto.nombre} | REF: ${producto.ref} | Enlace: ${window.location.href}`
    : `Hola Casa de modas SORELLE, me interesa esta prenda: ${producto.nombre} | REF: ${producto.ref} | Talla: ${talla || "por confirmar"} | Precio: ${precio} | Enlace: ${window.location.href}`;
  return `https://wa.me/573012125605?text=${encodeURIComponent(mensaje)}`;
}

function renderBreadcrumbs(items) {
  const contenido = items.map((item, index) => {
    const ultimo = index === items.length - 1;
    const etiqueta = escaparHtml(item.label);
    const crumb = item.href && !ultimo
      ? `<a href="${escaparHtml(item.href)}" data-link>${etiqueta}</a>`
      : `<span${ultimo ? ' aria-current="page"' : ""}>${etiqueta}</span>`;
    return `<li>${index ? '<span class="breadcrumb-separator" aria-hidden="true">/</span>' : ""}${crumb}</li>`;
  }).join("");
  return `<nav class="breadcrumbs" aria-label="Ruta de navegación"><ol>${contenido}</ol></nav>`;
}

function renderPrecioCatalogo(producto) {
  if (!Number.isFinite(producto.precio)) {
    return `<span class="editorial-price">Consultar precio</span>`;
  }
  const anterior = producto.precioAnterior
    ? `<span class="editorial-old-price">${formatoPrecio(producto.precioAnterior)}</span>`
    : "";
  return `<span class="editorial-price-group">${anterior}<span class="editorial-price">${formatoPrecio(producto.precio)}</span></span>`;
}

function renderTarjetaProducto(producto) {
  const slug = obtenerSlug(producto);
  const nombre = escaparHtml(producto.nombre);
  const etiqueta = producto.etiqueta
    ? `<span class="product-badge">${escaparHtml(producto.etiqueta)}</span>`
    : "";
  const etiquetaStock = tieneStockDisponible(producto)
    ? ""
    : '<span class="product-badge stock-badge">Agotado</span>';
  const imagen = escaparHtml(obtenerRutaImagen(producto.imagenes[0]));
  const colorNombre = escaparHtml(producto.colorNombre);
  const precio = renderPrecioCatalogo(producto);
  const disponibilidad = escaparHtml(tieneStockDisponible(producto)
    ? producto.disponibilidad || "Disponible"
    : "Agotado");

  return `
    <article class="product-card editorial-card">
      <div class="editorial-media">
        <a href="/producto/${encodeURIComponent(slug)}" data-link aria-label="Ver ${nombre}">
          <img src="${imagen}" alt="${nombre}" loading="lazy" ${atributosRespaldoImagen()}>
        </a>
        ${etiqueta}
        ${etiquetaStock}
        <button type="button" class="favorite-button" data-action="toggle-favorite" data-product-name="${nombre}" aria-label="Añadir ${nombre} a favoritos" aria-pressed="false">♡</button>
      </div>
      <div class="editorial-caption">
        <a class="editorial-name" href="/producto/${encodeURIComponent(slug)}" data-link>${nombre}</a>
        ${precio}
      </div>
      <p class="editorial-color">${colorNombre}</p>
      <p class="editorial-availability">${disponibilidad}</p>
    </article>`;
}

function renderTarjetas(lista) {
  if (!lista.length) {
    return '<p class="empty-state">No encontramos prendas con esos criterios. Prueba otra búsqueda o filtro.</p>';
  }
  return lista.map(renderTarjetaProducto).join("");
}

function renderTarjetasCatalogo(lista) {
  const productosVisibles = catalogState.mostrarTodos
    ? lista
    : lista.slice(0, LIMITE_PRODUCTOS_CATALOGO);
  return renderTarjetas(productosVisibles);
}

function renderBotonVerMas(cantidad) {
  return cantidad > LIMITE_PRODUCTOS_CATALOGO && !catalogState.mostrarTodos
    ? '<button type="button" class="load-more-button" data-action="show-more">VER MÁS PRENDAS</button>'
    : "";
}

function renderInicio() {
  const destacadas = [1, 8, 17, 14, 18, 24, 11, 22, 26, 19, 31, 23]
    .map((id) => productos.find((producto) => producto.id === id))
    .filter(Boolean);
  return `
    <section class="hero-section" aria-labelledby="hero-title">
      <div class="hero-content">
        <p class="eyebrow hero-eyebrow">Estilo que habla por ti</p>
        <h1 id="hero-title">Viste la belleza de ser tú.</h1>
        <p class="hero-copy">Prendas especiales para acompañarte en cada momento, con el encanto cálido de Cartagena.</p>
        <div class="hero-actions">
          <a href="/catalogo" data-link class="hero-button">Explorar colección <span aria-hidden="true">→</span></a>
          <a href="/nosotros" data-link class="secondary-button">Conoce SORELLE</a>
        </div>
      </div>
    </section>
    <section class="featured-section" aria-labelledby="featured-title">
      <div class="section-container">
        <div class="section-heading">
          <p class="eyebrow">Elegidas para ti</p>
          <h2 id="featured-title">Prendas destacadas</h2>
        </div>
        <div class="featured-carousel" data-featured-carousel>
          <button type="button" class="featured-carousel-arrow is-previous" data-action="featured-previous" aria-label="Ver prenda destacada anterior" aria-controls="featured-track">‹</button>
          <div class="featured-track" id="featured-track" role="region" aria-roledescription="carrusel" aria-label="Prendas destacadas" tabindex="0">${renderTarjetas(destacadas)}</div>
          <button type="button" class="featured-carousel-arrow is-next" data-action="featured-next" aria-label="Ver siguiente prenda destacada" aria-controls="featured-track">›</button>
        </div>
        <p class="centered-action"><a href="/catalogo" data-link class="text-link">Ver toda la colección <span aria-hidden="true">→</span></a></p>
        <div class="summary-panel">
          <div class="summary-image">
            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85" alt="Interior acogedor de una boutique de moda" loading="lazy" ${atributosRespaldoImagen()}>
          </div>
          <div class="summary-copy">
            <p class="eyebrow">Nuestra esencia</p>
            <h2>Un estilo propio, una atención cercana.</h2>
            <p>SORELLE es una casa de modas en Cartagena de Indias, donde seleccionamos prendas especiales y te acompañamos a encontrar aquellas que se sienten como tú.</p>
            <a href="/nosotros" data-link class="text-link">Nuestra historia <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>
    </section>`;
}

function limpiarCarruselDestacadas() {
  if (!featuredCarouselCleanup) return;
  featuredCarouselCleanup();
  featuredCarouselCleanup = null;
}

function obtenerIndiceSlideCarrusel(track, slides) {
  return slides.reduce((nearestIndex, slide, index) => {
    const distanciaActual = Math.abs(slides[nearestIndex].offsetLeft - track.scrollLeft);
    const distanciaNueva = Math.abs(slide.offsetLeft - track.scrollLeft);
    return distanciaNueva < distanciaActual ? index : nearestIndex;
  }, 0);
}

function desplazarCarruselDestacadas(direccion) {
  const track = document.querySelector("#featured-track");
  if (!track) return;
  const slides = Array.from(track.children).filter((slide) => slide.classList.contains("editorial-card"));
  if (!slides.length) return;
  const indiceActual = obtenerIndiceSlideCarrusel(track, slides);
  const indiceSiguiente = Math.max(0, Math.min(slides.length - 1, indiceActual + direccion));
  track.scrollTo({ left: slides[indiceSiguiente].offsetLeft, behavior: "smooth" });
}

function iniciarCarruselDestacadas() {
  const carrusel = document.querySelector("[data-featured-carousel]");
  const track = carrusel?.querySelector("#featured-track");
  if (!carrusel || !track) return;

  const productosOriginales = Array.from(track.children).filter((slide) => slide.classList.contains("editorial-card"));
  const cantidadOriginal = productosOriginales.length;
  if (!cantidadOriginal) return;
  const cantidadClones = Math.min(4, cantidadOriginal);
  const crearClonAccesible = (slide) => {
    const clon = slide.cloneNode(true);
    clon.setAttribute("aria-hidden", "true");
    clon.dataset.featuredClone = "true";
    clon.querySelectorAll("a, button").forEach((elemento) => elemento.setAttribute("tabindex", "-1"));
    return clon;
  };
  const clonesAnteriores = document.createDocumentFragment();
  productosOriginales.slice(-cantidadClones).forEach((slide) => clonesAnteriores.append(crearClonAccesible(slide)));
  track.insertBefore(clonesAnteriores, track.firstChild);
  const clonesSiguientes = document.createDocumentFragment();
  productosOriginales.slice(0, cantidadClones).forEach((slide) => clonesSiguientes.append(crearClonAccesible(slide)));
  track.append(clonesSiguientes);

  const slides = Array.from(track.children).filter((slide) => slide.classList.contains("editorial-card"));
  const indiceInicioOriginal = cantidadClones;
  const normalizarPosicion = () => {
    const indiceActual = obtenerIndiceSlideCarrusel(track, slides);
    const indiceRelativo = indiceActual - indiceInicioOriginal;
    const indiceNormalizado = indiceInicioOriginal + ((indiceRelativo % cantidadOriginal) + cantidadOriginal) % cantidadOriginal;
    if (indiceNormalizado === indiceActual) return;
    const comportamientoAnterior = track.style.scrollBehavior;
    track.style.scrollBehavior = "auto";
    track.scrollLeft = slides[indiceNormalizado].offsetLeft;
    track.style.scrollBehavior = comportamientoAnterior;
  };
  const indiceInicial = indiceInicioOriginal;
  track.style.scrollBehavior = "auto";
  track.scrollLeft = slides[indiceInicial].offsetLeft;
  track.style.scrollBehavior = "";

  let intervaloAutoplay = null;
  let temporizadorNormalizacion = null;
  const detenerAutoplay = () => {
    if (intervaloAutoplay === null) return;
    window.clearInterval(intervaloAutoplay);
    intervaloAutoplay = null;
  };
  const avanzar = () => {
    const indiceActual = obtenerIndiceSlideCarrusel(track, slides);
    const indiceSiguiente = Math.min(slides.length - 1, indiceActual + 1);
    track.scrollTo({ left: slides[indiceSiguiente].offsetLeft, behavior: "smooth" });
  };
  const iniciarAutoplay = () => {
    detenerAutoplay();
    intervaloAutoplay = window.setInterval(avanzar, FEATURED_AUTOPLAY_MS);
  };
  const programarNormalizacion = () => {
    window.clearTimeout(temporizadorNormalizacion);
    temporizadorNormalizacion = window.setTimeout(normalizarPosicion, 180);
  };
  const finalizarDesplazamiento = () => {
    window.clearTimeout(temporizadorNormalizacion);
    normalizarPosicion();
  };
  const pausar = () => detenerAutoplay();
  const reanudar = () => iniciarAutoplay();

  track.addEventListener("scroll", programarNormalizacion, { passive: true });
  track.addEventListener("scrollend", finalizarDesplazamiento);
  carrusel.addEventListener("mouseenter", pausar);
  carrusel.addEventListener("mouseleave", reanudar);
  carrusel.addEventListener("touchstart", pausar, { passive: true });
  carrusel.addEventListener("touchend", reanudar, { passive: true });
  carrusel.addEventListener("touchcancel", reanudar, { passive: true });
  iniciarAutoplay();

  featuredCarouselCleanup = () => {
    detenerAutoplay();
    window.clearTimeout(temporizadorNormalizacion);
    track.removeEventListener("scroll", programarNormalizacion);
    track.removeEventListener("scrollend", finalizarDesplazamiento);
    carrusel.removeEventListener("mouseenter", pausar);
    carrusel.removeEventListener("mouseleave", reanudar);
    carrusel.removeEventListener("touchstart", pausar);
    carrusel.removeEventListener("touchend", reanudar);
    carrusel.removeEventListener("touchcancel", reanudar);
  };
}

function normalizarBusqueda(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerProductosFiltrados() {
  const consulta = normalizarBusqueda(catalogState.busqueda);
  const lista = productos.filter((producto) => {
    const coincideCategoria = catalogState.categoria === "todos"
      || (catalogState.categoria === "hombre" || catalogState.categoria === "mujer"
        ? producto.audiencia === catalogState.categoria
        : producto.categoria === catalogState.categoria);
    const coincideTalla = !catalogState.talla || producto.tallas.includes(catalogState.talla);
    const contenido = normalizarBusqueda([
      producto.nombre,
      producto.ref,
      producto.categoria,
      producto.audiencia,
      producto.colorNombre
    ].join(" "));
    return coincideCategoria && coincideTalla && (!consulta || contenido.includes(consulta));
  });

  if (catalogState.ordenar === "menor-precio") {
    lista.sort((a, b) => {
      const precioA = Number.isFinite(a.precio) ? a.precio : Number.POSITIVE_INFINITY;
      const precioB = Number.isFinite(b.precio) ? b.precio : Number.POSITIVE_INFINITY;
      return precioA === precioB ? 0 : precioA < precioB ? -1 : 1;
    });
  } else if (catalogState.ordenar === "mayor-precio") {
    lista.sort((a, b) => {
      const precioA = Number.isFinite(a.precio) ? a.precio : Number.NEGATIVE_INFINITY;
      const precioB = Number.isFinite(b.precio) ? b.precio : Number.NEGATIVE_INFINITY;
      return precioA === precioB ? 0 : precioA > precioB ? -1 : 1;
    });
  }
  return lista;
}

function renderPanelFiltros() {
  const categoriasMarkup = categorias.map((categoria) => {
    const activo = categoria.slug === catalogState.categoria;
    return `<button type="button" class="filter-category-button" data-action="filter-category" data-category="${categoria.slug}" aria-pressed="${activo}">${categoria.nombre}<span aria-hidden="true">→</span></button>`;
  }).join("");
  return `
    <div class="filter-overlay" data-action="close-filters" aria-hidden="true"></div>
    <aside id="filter-panel" class="filter-panel" aria-label="Filtros del catálogo" aria-hidden="true">
      <div class="filter-panel-header">
        <h2>Filtros</h2>
        <button type="button" class="panel-close" data-action="close-filters" aria-label="Cerrar filtros">×</button>
      </div>
      <div class="filter-group">
        <h3>Buscar</h3>
        <input id="filter-search" class="filter-search" type="search" value="${escaparHtml(catalogState.busqueda)}" placeholder="Prenda, referencia o color" autocomplete="off">
      </div>
      <div class="filter-group">
        <h3>Categoría</h3>
        <div class="filter-category-list">${categoriasMarkup}</div>
      </div>
      <div class="filter-panel-footer">
        <button type="button" class="filter-clear" data-action="clear-filters">Limpiar búsqueda</button>
      </div>
    </aside>`;
}

function renderCatalogo(categoria = "todos") {
  catalogState = { ...catalogState, categoria, busqueda: "", talla: "", ordenar: "destacados", mostrarTodos: false };
  const categoriaLabel = categoria === "todos" ? "Todos" : obtenerCategoriaNombre(categoria);
  const lista = obtenerProductosFiltrados();
  const cantidad = lista.length;

  return `
    <section class="catalog-section editorial-catalog" aria-labelledby="catalog-title">
      <div class="section-container">
        ${renderBreadcrumbs([
          { label: "Inicio", href: "/" },
          { label: "Catálogo", href: "/catalogo" },
          { label: categoriaLabel }
        ])}
        <div class="section-heading editorial-heading">
          <p class="eyebrow">Colección SORELLE</p>
          <h1 id="catalog-title">${escaparHtml(categoriaLabel)}</h1>
        </div>
        <div class="catalog-controls">
          <button type="button" class="filter-toggle" data-action="toggle-filters" aria-expanded="false" aria-controls="filter-panel">
            <span class="filter-icon" aria-hidden="true"><span></span><span></span><span></span></span>
            Filtros
          </button>
          <div class="catalog-control-group">
            <label class="catalog-sort">
              <span>Ordenar por:</span>
              <select id="catalog-sort" aria-label="Ordenar productos">
                <option value="destacados" selected>Destacados</option>
                <option value="menor-precio">Menor precio</option>
                <option value="mayor-precio">Mayor precio</option>
              </select>
            </label>
            <div class="catalog-view" role="group" aria-label="Columnas del catálogo">
              <span class="catalog-view-label">Ver:</span>
              <button type="button" class="view-button" data-action="set-columns" data-columns="2" aria-label="Ver 2 columnas" aria-pressed="false">2</button>
              <button type="button" class="view-button active" data-action="set-columns" data-columns="4" aria-label="Ver 4 columnas" aria-pressed="true">4</button>
            </div>
          </div>
        </div>
        <p class="result-count" id="result-count" aria-live="polite">${cantidad} ${cantidad === 1 ? "prenda" : "prendas"}</p>
        <div id="product-grid" class="product-grid editorial-grid" data-columns="4">${renderTarjetasCatalogo(lista)}</div>
        <div id="catalog-show-more" class="catalog-load-more">${renderBotonVerMas(cantidad)}</div>
        ${renderPanelFiltros()}
      </div>
    </section>`;
}

function renderListaAcordeon(contenido) {
  const pares = Array.isArray(contenido)
    ? contenido.map((item) => ["", item])
    : Object.entries(contenido);
  return `<ul>${pares.map(([clave, valor]) => `<li>${clave ? `<strong>${escaparHtml(clave)}:</strong> ` : ""}${escaparHtml(valor)}</li>`).join("")}</ul>`;
}

function renderAcordeon(titulo, contenido) {
  return `
    <details class="product-accordion">
      <summary>${titulo}</summary>
      <div class="accordion-content">${renderListaAcordeon(contenido)}</div>
    </details>`;
}

function renderGaleria(producto) {
  const fotos = producto.imagenes.map((imagen, index) => `
    <figure class="gallery-slide" data-gallery-index="${index}">
      <img src="${escaparHtml(obtenerRutaImagen(imagen))}" alt="${escaparHtml(producto.nombre)} — vista ${index + 1}" ${index ? 'loading="lazy"' : 'fetchpriority="high"'} draggable="false" ${atributosRespaldoImagen()}>
    </figure>
  `).join("");
  const miniaturas = producto.imagenes.length > 1 ? producto.imagenes.map((imagen, index) => `
    <button type="button" class="gallery-thumbnail${index === 0 ? " active" : ""}" data-action="gallery-slide" data-index="${index}" aria-label="Ver foto ${index + 1}" aria-pressed="${index === 0}">
      <img src="${escaparHtml(obtenerRutaImagen(imagen))}" alt="" loading="lazy" draggable="false" ${atributosRespaldoImagen()}>
    </button>
  `).join("") : "";
  const controles = producto.imagenes.length > 1
    ? `<button type="button" class="gallery-arrow gallery-arrow-previous" data-action="gallery-previous" aria-label="Ver foto anterior">‹</button>
       <button type="button" class="gallery-arrow gallery-arrow-next" data-action="gallery-next" aria-label="Ver foto siguiente">›</button>`
    : "";
  const etiqueta = producto.etiqueta
    ? `<span class="product-badge gallery-badge">${escaparHtml(producto.etiqueta)}</span>`
    : "";

  return `
    <div class="product-gallery-column">
      <div class="editorial-gallery">
        ${etiqueta}
        <div class="gallery-track" aria-label="Galería de ${escaparHtml(producto.nombre)}" tabindex="0">${fotos}</div>
        ${controles}
      </div>
      ${miniaturas ? `<div class="gallery-thumbnails" role="group" aria-label="Miniaturas de fotos">${miniaturas}</div>` : ""}
    </div>`;
}

function renderProducto(producto) {
  selectedProductSize = "";
  const categoriaNombre = obtenerCategoriaNombre(producto.categoria);
  const sinStock = !tieneStockDisponible(producto);
  const precioActual = Number.isFinite(producto.precio)
    ? `<span class="product-price-current">${formatoPrecio(producto.precio)}</span>`
    : `<span class="product-price-current">Consultar precio</span>`;
  const precioAnterior = producto.precioAnterior
    ? `<span class="product-price-before">${formatoPrecio(producto.precioAnterior)}</span>`
    : "";
  const descuento = producto.precioAnterior
    ? `<span class="product-discount">${escaparHtml(producto.etiqueta)}</span>`
    : "";
  const tallas = producto.tallas.map((talla) => `
    <button type="button" class="size-button${producto.tallasAgotadas.includes(talla) || !producto.stock ? " is-sold-out" : ""}" data-action="select-size" data-size="${escaparHtml(talla)}" aria-pressed="false"${producto.tallasAgotadas.includes(talla) || !producto.stock ? ` aria-label="${escaparHtml(talla)}, agotada" disabled` : ""}>${escaparHtml(talla)}</button>
  `).join("");
  const selectorTallas = producto.tallas.length
    ? `<div class="size-heading">
         <h2>Selecciona tu talla</h2>
         <button type="button" class="size-guide-trigger" data-action="open-size-guide">Saber mi talla</button>
       </div>
       <div class="size-options" role="group" aria-label="Seleccionar talla">${tallas}</div>`
    : `<p class="product-size-query">Consulta por WhatsApp los precios y las tallas disponibles.</p>`;
  const pedidoDeshabilitado = sinStock || producto.tallas.length
    ? 'disabled aria-disabled="true"'
    : 'aria-disabled="false"';
  const textoPedido = sinStock ? "Agotado" : (producto.tallas.length ? "Pedir por WhatsApp" : "Consultar por WhatsApp");
  const recomendados = productos.filter((item) => item.id !== producto.id).slice(0, 4);

  return `
    <section class="content-section editorial-product-section" aria-labelledby="product-title">
      <div class="section-container">
        ${renderBreadcrumbs([
          { label: "Inicio", href: "/" },
          { label: categoriaNombre, href: `/catalogo/${producto.categoria}` },
          { label: producto.nombre }
        ])}
        <div class="editorial-product-layout">
          ${renderGaleria(producto)}
          <div class="product-info-sticky">
            <h1 id="product-title">${escaparHtml(producto.nombre)}</h1>
            <p class="product-reference">${escaparHtml(producto.ref)}</p>
            ${sinStock ? '<span class="product-badge stock-badge product-detail-stock-badge">Agotado</span>' : ""}
            <div class="product-price-line">
              ${precioAnterior}
              ${precioActual}
              ${descuento}
            </div>
            <p class="product-color-line">
              <span class="color-swatch" style="--swatch-color: ${escaparHtml(producto.colorHex)}" aria-hidden="true"></span>
              Color: ${escaparHtml(producto.colorNombre)}
            </p>
            <p class="product-availability">Disponibilidad: ${escaparHtml(sinStock ? "Agotado" : (producto.disponibilidad || "Disponible"))}</p>
            ${selectorTallas}
            <button type="button" class="editorial-order-button" data-action="product-order" data-product-slug="${escaparHtml(obtenerSlug(producto))}" ${pedidoDeshabilitado}>
              <svg class="product-order-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 8h12l1 13H5L6 8Zm3 0a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>
              <span>${textoPedido}</span>
            </button>
            <a class="size-help-link" href="${crearUrlWhatsApp(producto, "", true)}" target="_blank" rel="noopener noreferrer">Consultar precio y tallas por WhatsApp</a>
            <div class="product-accordions">
              ${renderAcordeon("Detalles del producto", producto.detalles)}
              ${renderAcordeon("Guía de cuidado de ropa", producto.cuidados)}
              ${renderAcordeon("Especificaciones", producto.especificaciones)}
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="recommended-section" aria-labelledby="recommended-title">
      <div class="section-container">
        <div class="section-heading">
          <p class="eyebrow">Completa tu look</p>
          <h2 id="recommended-title">Recomendados</h2>
        </div>
        <div class="product-grid editorial-grid recommended-grid" data-columns="4">${renderTarjetas(recomendados)}</div>
      </div>
    </section>`;
}

function renderNosotros() {
  return `
    <section class="content-section about-section" aria-labelledby="about-title">
      <div class="section-container">
        <div class="about-layout">
          <div class="about-image">
            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85" alt="Espacio cálido y cuidado de una boutique de moda" loading="lazy" ${atributosRespaldoImagen()}>
          </div>
          <div class="about-copy">
            <p class="eyebrow">Casa de modas en Cartagena</p>
            <h1 id="about-title">La moda también es una forma de sentir.</h1>
            <p>SORELLE nació del deseo de crear un espacio cercano para mujeres que buscan vestir con autenticidad. Desde Cartagena de Indias, nuestra casa de modas reúne prendas escogidas con cuidado, inspiradas en la luz, los colores y el ritmo especial del Caribe.</p>
            <p>Creemos en una moda que acompaña, no que impone: siluetas cómodas, materiales agradables y detalles que hacen especial cada pieza. Nuestra selección está pensada para que encuentres ropa que puedas llevar a tu manera y volver a elegir con gusto.</p>
            <p>La asesoría personalizada es parte de nuestra esencia. Escuchamos lo que buscas y te ayudamos a descubrir combinaciones, colores y tallas que se adapten a ti, para que cada visita se sienta como una conversación entre amigas.</p>
            <a href="/contacto" data-link class="text-link">Ven a conocernos <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <div class="values-grid">
          <article class="value-card"><h2>Selección cuidada</h2><p>Cada prenda se elige con atención a su calidad, comodidad y personalidad.</p></article>
          <article class="value-card"><h2>Estilo auténtico</h2><p>Creemos que vestirse bien empieza por sentirse bien con lo que llevas puesto.</p></article>
          <article class="value-card"><h2>Atención cercana</h2><p>Te acompañamos con asesoría personalizada en nuestra boutique en Cartagena.</p></article>
        </div>
      </div>
    </section>`;
}

function renderContacto() {
  return `
    <section class="content-section contact-section" aria-labelledby="contact-title">
      <div class="section-container">
        <div class="contact-layout">
          <div class="contact-intro">
            <p class="eyebrow">Estamos para ayudarte</p>
            <h1 id="contact-title">Hablemos de tu próximo look.</h1>
            <p>Visítanos en Cartagena o escríbenos por WhatsApp. Será un gusto asesorarte y ayudarte a encontrar tu próxima prenda favorita.</p>
            <div class="contact-details">
              <div class="contact-detail"><h2>Horario</h2><p>Lunes a Sábado<br>8:00 a. m. – 5:00 p. m.</p></div>
              <div class="contact-detail"><h2>Ubicación</h2><p>Cartagena de Indias<br>CP 470001, Colombia</p></div>
              <div class="contact-detail"><h2>Teléfono</h2><a href="tel:+573012125605">301 2125605</a></div>
            </div>
          </div>
          <form id="contact-form" class="contact-form">
            <h2>Envíanos un mensaje</h2>
            <div class="form-field">
              <label for="contact-name">Tu nombre</label>
              <input id="contact-name" name="nombre" type="text" autocomplete="name" required>
            </div>
            <div class="form-field">
              <label for="contact-phone">Tu teléfono (opcional)</label>
              <input id="contact-phone" name="telefono" type="tel" autocomplete="tel">
            </div>
            <div class="form-field">
              <label for="contact-message">¿Cómo podemos ayudarte?</label>
              <textarea id="contact-message" name="mensaje" rows="4" required></textarea>
            </div>
            <button type="submit" class="submit-button">Continuar por WhatsApp</button>
          </form>
        </div>
      </div>
    </section>`;
}

function renderAdminLogin() {
  const mensajeConfiguracion = avisoAdminSupabase || (!supabaseClient
    ? "Configura SUPABASE_URL y SUPABASE_ANON_KEY en js/app.js y verifica que el SDK de Supabase se haya cargado."
    : "");
  return `
    <section class="admin-page" aria-label="Acceso al panel de administración">
      <dialog id="admin-login-modal" class="site-modal admin-login-modal" aria-labelledby="admin-login-title">
        <div class="admin-modal-content">
          <p class="eyebrow">Acceso seguro</p>
          <h1 id="admin-login-title">SORELLE · ADMINISTRACIÓN</h1>
          <p class="admin-security-note">Ingresa con la cuenta autorizada en Supabase Auth. Los cambios del catálogo se guardan en la base de datos.</p>
          <form id="admin-login-form" class="admin-form">
            <label class="form-field">
              <span>Correo</span>
              <input name="correo" type="email" autocomplete="username" required>
            </label>
            <label class="form-field">
              <span>Contraseña</span>
              <input name="contrasena" type="password" autocomplete="current-password" required>
            </label>
            <p id="admin-login-error" class="admin-message is-error" role="alert"${mensajeConfiguracion ? "" : " hidden"}>${escaparHtml(mensajeConfiguracion)}</p>
            <div class="admin-form-actions">
              <button type="submit" class="admin-primary-button">Ingresar</button>
              <button type="button" class="admin-secondary-button" data-action="admin-cancel">Cancelar</button>
            </div>
          </form>
        </div>
      </dialog>
    </section>`;
}

function renderAdminFilas(lista) {
  if (!lista.length) {
    return '<tr><td class="admin-empty-row" colspan="6">No hay productos que coincidan con la búsqueda.</td></tr>';
  }

  return lista.map((producto) => {
    const nombre = escaparHtml(producto.nombre);
    const imagen = escaparHtml(obtenerRutaImagen(producto.imagenes[0] || IMAGEN_RESPALDO));
    const precio = Number.isFinite(producto.precio) ? formatoPrecio(producto.precio) : "Consultar";
    const disponibilidad = tieneStockDisponible(producto)
      ? producto.disponibilidad || "Disponible"
      : "Agotado";
    return `
      <tr>
        <td><img class="admin-product-thumb" src="${imagen}" alt="" ${atributosRespaldoImagen()}></td>
        <td><strong>${nombre}</strong><span>${escaparHtml(producto.ref)}</span></td>
        <td>${escaparHtml(obtenerCategoriaNombre(producto.categoria))}</td>
        <td>${escaparHtml(precio)}</td>
        <td>${escaparHtml(disponibilidad)}</td>
        <td class="admin-row-actions">
          <button type="button" class="admin-text-button" data-action="admin-edit-product" data-product-id="${producto.id}">Editar</button>
          <button type="button" class="admin-text-button is-danger" data-action="admin-delete-product" data-product-id="${producto.id}" data-product-name="${nombre}">Eliminar</button>
        </td>
      </tr>`;
  }).join("");
}

function renderAdminPanel() {
  const conteo = productos.length;
  const mensajeAdmin = avisoAdminSupabase || avisoCatalogoSupabase;
  const mensaje = mensajeAdmin
    ? `<p id="admin-message" class="admin-message is-error" role="alert">${escaparHtml(mensajeAdmin)}</p>`
    : '<p id="admin-message" class="admin-message" role="status" hidden></p>';

  return `
    <section class="admin-page" aria-labelledby="admin-panel-title">
      <div class="admin-panel">
        <header class="admin-panel-header">
          <div>
            <p class="eyebrow">SORELLE · Gestión de catálogo</p>
            <h1 id="admin-panel-title">Administración</h1>
            <p>Los cambios se guardan directamente en Supabase.</p>
          </div>
          <div class="admin-header-actions">
            <button type="button" class="admin-secondary-button" data-action="admin-back-store">Volver a la tienda</button>
            <button type="button" class="admin-secondary-button" data-action="admin-logout">Cerrar sesión</button>
          </div>
        </header>
        <div class="admin-toolbar">
          <label class="admin-search">
            <span class="visually-hidden">Buscar productos</span>
            <input id="admin-product-search" type="search" placeholder="Buscar por nombre, categoría o referencia" autocomplete="off">
          </label>
          <button type="button" class="admin-primary-button" data-action="admin-new-product">+ NUEVO PRODUCTO</button>
        </div>
        ${mensaje}
        <p id="admin-product-count" class="admin-product-count" aria-live="polite">${conteo} ${conteo === 1 ? "producto" : "productos"}</p>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr><th scope="col">Foto</th><th scope="col">Producto</th><th scope="col">Categoría</th><th scope="col">Precio</th><th scope="col">Disponibilidad</th><th scope="col">Acciones</th></tr>
            </thead>
            <tbody id="admin-product-list">${renderAdminFilas(productos)}</tbody>
          </table>
        </div>
      </div>
      <dialog id="admin-product-modal" class="site-modal admin-product-modal" aria-labelledby="admin-product-title">
        <div class="modal-header">
          <div>
            <p class="eyebrow">Catálogo SORELLE</p>
            <h2 id="admin-product-title">Nuevo producto</h2>
          </div>
          <button type="button" class="modal-close" data-action="admin-close-product-modal" aria-label="Cerrar formulario">×</button>
        </div>
        <form id="admin-product-form" class="admin-form">
          <input name="id" type="hidden">
          <div class="admin-form-grid">
            <label class="form-field admin-field-wide">
              <span>Nombre</span>
              <input name="nombre" type="text" maxlength="100" required>
            </label>
            <label class="form-field">
              <span>Categoría</span>
              <select name="categoria" required>
                <option value="camisas">Camisas / Blusas</option>
                <option value="conjuntos">Conjuntos</option>
                <option value="vestidos">Vestidos</option>
              </select>
            </label>
            <label class="form-field">
              <span>Público</span>
              <select name="audiencia" required>
                <option value="mujer">Mujer</option>
                <option value="hombre">Hombre</option>
              </select>
            </label>
            <label class="form-field">
              <span>Precio (COP, opcional)</span>
              <input name="precio" type="number" min="0" step="1" inputmode="numeric">
            </label>
            <label class="form-field">
              <span>Disponibilidad</span>
              <select name="disponibilidad" required>
                <option>Disponible</option>
                <option>Agotado</option>
                <option>Consultar</option>
              </select>
            </label>
            <label class="form-field">
              <span>Etiqueta (opcional)</span>
              <input name="etiqueta" type="text" maxlength="24" placeholder="NEW">
            </label>
            <label class="form-field">
              <span>Referencia</span>
              <input name="ref" type="text" maxlength="30" required>
            </label>
            <label class="form-field">
              <span>Material</span>
              <input name="material" type="text" maxlength="120" required>
            </label>
            <label class="form-field">
              <span>Ajuste / fit</span>
              <input name="fit" type="text" maxlength="100" required>
            </label>
            <label class="form-field">
              <span>Tallas disponibles (separadas por comas)</span>
              <input name="tallas" type="text" maxlength="80" placeholder="XS, S, M, L">
            </label>
            <label class="form-field">
              <span>Tallas agotadas (separadas por comas)</span>
              <input name="tallasAgotadas" type="text" maxlength="80" placeholder="M, L">
            </label>
            <label class="form-field">
              <span class="admin-checkbox-label"><input name="stock" type="checkbox" value="true" checked> Hay unidades disponibles</span>
            </label>
            <label class="form-field">
              <span>Color</span>
              <input name="colorNombre" type="text" maxlength="60" value="Consultar">
            </label>
            <label class="form-field">
              <span>Color de referencia</span>
              <input name="colorHex" type="color" value="#C5A059">
            </label>
            <label class="form-field admin-field-wide">
              <span>Descripción</span>
              <textarea name="descripcion" rows="3" maxlength="600" required></textarea>
            </label>
            <label class="form-field admin-field-wide">
              <span>Cuidados</span>
              <textarea name="cuidados" rows="2" maxlength="400" required></textarea>
            </label>
            <label class="form-field admin-field-wide">
              <span>Imagen mediante URL (HTTPS o ruta img/)</span>
              <input id="admin-image-url" name="imagenUrl" type="text" maxlength="2048" placeholder="https://... o img/1.jfif">
            </label>
            <label class="form-field admin-field-wide">
              <span>O carga una imagen local (máximo 2 MB)</span>
              <input id="admin-image-file" type="file" accept="image/*">
            </label>
          </div>
          <input id="admin-image-data" name="imagenBase64" type="hidden">
          <img id="admin-image-preview" class="admin-image-preview" src="${IMAGEN_RESPALDO}" alt="Vista previa de la imagen del producto">
          <p id="admin-image-error" class="admin-message is-error" role="alert" hidden></p>
          <div class="admin-form-actions">
            <button id="admin-save-product" type="submit" class="admin-primary-button">Guardar producto</button>
            <button type="button" class="admin-secondary-button" data-action="admin-close-product-modal">Cancelar</button>
          </div>
        </form>
      </dialog>
    </section>`;
}

function renderAdminLoading() {
  return `
    <section class="admin-page" aria-label="Acceso al panel de administración">
      <p class="admin-message" role="status">Verificando la sesión segura de Supabase…</p>
    </section>`;
}

function renderNoEncontrado() {
  return `
    <section class="not-found">
      <p class="eyebrow">SORELLE</p>
      <h1>Esta página no está disponible.</h1>
      <p>Revisa la dirección o vuelve a explorar nuestra colección.</p>
      <a href="/" data-link class="hero-button">Volver al inicio</a>
    </section>`;
}

function restaurarRuta404() {
  const parametros = new URLSearchParams(window.location.search);
  const rutaSolicitada = parametros.get("sorelle_route");
  if (!rutaSolicitada) return;

  const url = new URL(rutaSolicitada, window.location.origin);
  if (url.origin !== window.location.origin) return;
  const ruta = `${construirRutaApp(url.pathname)}${url.search}${url.hash}`;
  window.history.replaceState({}, "", ruta);
}

function obtenerRuta() {
  let pathname;
  try {
    pathname = decodeURIComponent(
      window.location.pathname.replace(/^\/sorelle(?=\/|$)/, "") || "/"
    );
  } catch (error) {
    console.error("La dirección solicitada contiene caracteres no válidos.", error);
    return { tipo: "no-encontrado" };
  }

  const ruta = pathname.replace(/\/+$/, "") || "/";
  if (ruta === "/" || ruta === "/inicio") return { tipo: "inicio" };
  if (ruta === "/admin") return { tipo: "admin" };
  if (ruta === "/catalogo") return { tipo: "catalogo", categoria: "todos" };

  const partes = ruta.split("/").filter(Boolean);
  if (partes[0] === "catalogo" && partes.length === 2) {
    const categoriaValida = categorias.some((categoria) => categoria.slug === partes[1] && categoria.slug !== "todos");
    return categoriaValida ? { tipo: "catalogo", categoria: partes[1] } : { tipo: "no-encontrado" };
  }

  if (partes[0] === "producto" && partes.length === 2) {
    const producto = productos.find((item) => obtenerSlug(item) === partes[1]);
    return producto ? { tipo: "producto", producto } : { tipo: "no-encontrado" };
  }

  if (ruta === "/nosotros") return { tipo: "nosotros" };
  if (ruta === "/contacto") return { tipo: "contacto" };
  return { tipo: "no-encontrado" };
}

function actualizarNavegacion(tipo) {
  const paginaActiva = tipo === "producto" || tipo === "catalogo"
    ? "catalogo"
    : tipo === "no-encontrado"
      ? ""
      : tipo;

  document.querySelectorAll("[data-nav]").forEach((enlace) => {
    const activo = enlace.dataset.nav === paginaActiva;
    enlace.classList.toggle("active", activo);
    if (activo) {
      enlace.setAttribute("aria-current", "page");
    } else {
      enlace.removeAttribute("aria-current");
    }
  });
}

function cerrarMenuMovil() {
  navLinks.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");
}

function cerrarPanelFiltros() {
  const panel = document.querySelector("#filter-panel");
  const overlay = document.querySelector(".filter-overlay");
  const boton = document.querySelector(".filter-toggle");
  if (panel?.classList.contains("is-open")) boton?.focus();
  panel?.classList.remove("is-open");
  overlay?.classList.remove("is-open");
  panel?.setAttribute("aria-hidden", "true");
  boton?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("filters-open");
}

function alternarPanelFiltros(abierto) {
  const panel = document.querySelector("#filter-panel");
  const overlay = document.querySelector(".filter-overlay");
  const boton = document.querySelector(".filter-toggle");
  if (!panel || !overlay || !boton) return;

  panel.classList.toggle("is-open", abierto);
  overlay.classList.toggle("is-open", abierto);
  panel.setAttribute("aria-hidden", String(!abierto));
  boton.setAttribute("aria-expanded", String(abierto));
  document.body.classList.toggle("filters-open", abierto);
}

function actualizarResultadosCatalogo() {
  const grid = document.querySelector("#product-grid");
  const contador = document.querySelector("#result-count");
  const verMas = document.querySelector("#catalog-show-more");
  if (!grid || !contador || !verMas) return;

  const lista = obtenerProductosFiltrados();
  grid.innerHTML = renderTarjetasCatalogo(lista);
  verMas.innerHTML = renderBotonVerMas(lista.length);
  contador.textContent = `${lista.length} ${lista.length === 1 ? "prenda" : "prendas"}`;
}

function actualizarColumnasCatalogo(columnas) {
  const grid = document.querySelector("#product-grid");
  if (!grid) return;

  catalogState.columnas = columnas;
  grid.dataset.columns = String(columnas);
  document.querySelectorAll(".view-button").forEach((boton) => {
    const activo = Number(boton.dataset.columns) === columnas;
    boton.classList.toggle("active", activo);
    boton.setAttribute("aria-pressed", String(activo));
  });
}

function abrirModal(id) {
  const modal = document.querySelector(`#${id}`);
  if (!modal) return;
  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "");
  }
}

function cerrarModal(boton) {
  const modal = boton.closest("dialog");
  if (modal?.open && typeof modal.close === "function") {
    modal.close();
  } else {
    modal?.removeAttribute("open");
  }
}

function mostrarMensajeAdmin(mensaje, esError = false, selector = "#admin-message") {
  const elemento = document.querySelector(selector);
  if (!elemento) {
    if (mensaje) console.error(mensaje);
    return;
  }
  elemento.textContent = mensaje;
  elemento.hidden = !mensaje;
  elemento.classList.toggle("is-error", esError);
}

async function iniciarSesionAdmin(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const mensaje = document.querySelector("#admin-login-error");
  const boton = formulario.querySelector('[type="submit"]');
  if (!supabaseClient) {
    mostrarMensajeAdmin(
      "Supabase no está configurado. Reemplaza la URL y la clave anon en js/app.js y vuelve a cargar la página.",
      true,
      "#admin-login-error"
    );
    return;
  }

  const datos = new FormData(formulario);
  const email = String(datos.get("correo") || "").trim();
  const password = String(datos.get("contrasena") || "");
  if (boton) boton.disabled = true;
  if (mensaje) mensaje.hidden = true;

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      const credencialesInvalidas = /invalid login credentials|invalid credentials/i.test(error.message || "");
      if (credencialesInvalidas) {
        mostrarMensajeAdmin("Correo o contraseña incorrectos.", true, "#admin-login-error");
        formulario.elements.namedItem("contrasena").value = "";
        formulario.elements.namedItem("contrasena").focus();
        if (boton) boton.disabled = false;
        return;
      }
      throw error;
    }
    if (!data.session) throw new Error("Supabase Auth no devolvió una sesión activa.");
    sesionAdmin = data.session;
    avisoAdminSupabase = "";
    renderizarRuta();
    window.scrollTo(0, 0);
  } catch (error) {
    const mensajeError = obtenerMensajeErrorSupabase(error, "No se pudo iniciar sesión con Supabase Auth.");
    mostrarMensajeAdmin(mensajeError, true, "#admin-login-error");
    formulario.elements.namedItem("contrasena").value = "";
    formulario.elements.namedItem("contrasena").focus();
    if (boton) boton.disabled = false;
  }
}

async function cerrarSesionAdmin() {
  if (!supabaseClient) {
    mostrarMensajeAdmin("No hay una conexión de Supabase disponible para cerrar la sesión.", true);
    return;
  }
  try {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    sesionAdmin = null;
    navegarA("/");
  } catch (error) {
    avisoAdminSupabase = obtenerMensajeErrorSupabase(error, "No se pudo cerrar la sesión de Supabase.");
    mostrarMensajeAdmin(avisoAdminSupabase, true);
  }
}

async function eliminarProductoAdmin(id) {
  const producto = productos.find((item) => item.id === id);
  if (!producto) {
    mostrarMensajeAdmin("No se encontró el producto que intentas eliminar.", true);
    return;
  }
  if (!window.confirm(`¿Eliminar "${producto.nombre}" del catálogo de Supabase?`)) return;
  if (!supabaseClient || !sesionAdminActiva()) {
    mostrarMensajeAdmin("La sesión de Supabase no está activa. Vuelve a ingresar para eliminar prendas.", true);
    return;
  }

  try {
    const { data, error } = await supabaseClient
      .from("productos")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) throw error;
    if (!Array.isArray(data) || data.length !== 1) {
      throw new Error("Supabase no confirmó la eliminación de la prenda.");
    }
    productos = productos.filter((item) => item.id !== id);
    avisoAdminSupabase = "";
    renderizarRuta();
  } catch (error) {
    avisoAdminSupabase = obtenerMensajeErrorSupabase(
      error,
      "No se pudo eliminar la prenda de Supabase. Revisa los permisos y las políticas RLS."
    );
    mostrarMensajeAdmin(avisoAdminSupabase, true);
  }
}

function actualizarListadoAdmin() {
  const listaElement = document.querySelector("#admin-product-list");
  if (!listaElement) return;

  const consulta = normalizarBusqueda(adminState.busqueda);
  const filtrados = productos.filter((producto) => normalizarBusqueda([
    producto.nombre,
    producto.ref,
    producto.categoria,
    producto.audiencia,
    producto.disponibilidad
  ].join(" ")).includes(consulta));
  listaElement.innerHTML = renderAdminFilas(filtrados);

  const contador = document.querySelector("#admin-product-count");
  if (contador) {
    contador.textContent = `${filtrados.length} ${filtrados.length === 1 ? "producto" : "productos"}`;
  }
}

function actualizarVistaPreviaAdmin(imagen) {
  const vistaPrevia = document.querySelector("#admin-image-preview");
  if (!vistaPrevia) return;
  vistaPrevia.src = imagen && imagen.startsWith("blob:")
    ? imagen
    : imagen && esImagenAdmitida(imagen)
      ? obtenerRutaImagen(imagen)
    : IMAGEN_RESPALDO;
}

async function subirImagenProducto(archivo, idProducto) {
  const nombreArchivo = String(archivo.name || "imagen")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .slice(-100);
  const rutaStorage = `${idProducto}-${Date.now()}-${nombreArchivo}`;
  const { error } = await supabaseClient.storage
    .from("productos")
    .upload(rutaStorage, archivo, {
      upsert: true,
      contentType: archivo.type
    });
  if (error) throw error;

  const { data } = supabaseClient.storage.from("productos").getPublicUrl(rutaStorage);
  if (!data?.publicUrl) throw new Error("Supabase no devolvió la URL pública de la imagen.");
  return { rutaStorage, publicUrl: data.publicUrl };
}

function validarImagenAdmin(imagen) {
  const valor = String(imagen || "").trim();
  if (!valor) return IMAGEN_RESPALDO;
  if (/^\/?img\/[a-z0-9._-]+$/i.test(valor) && !valor.includes("..")) return valor;

  let url;
  try {
    url = new URL(valor);
  } catch (error) {
    throw new TypeError("Ingresa una URL HTTPS válida o una ruta dentro de img/.");
  }
  if (url.protocol !== "https:") {
    throw new TypeError("Por seguridad, las imágenes externas deben usar HTTPS.");
  }
  return url.href;
}

function abrirEditorProducto(id = null) {
  limpiarSeleccionImagenAdmin();
  const formulario = document.querySelector("#admin-product-form");
  const titulo = document.querySelector("#admin-product-title");
  const producto = id === null ? null : productos.find((item) => item.id === id);
  if (!formulario || !titulo) return;
  if (id !== null && !producto) {
    mostrarMensajeAdmin("No se encontró el producto que intentas editar.", true);
    return;
  }

  formulario.reset();
  document.querySelector("#admin-save-product").disabled = false;
  formulario.elements.namedItem("id").value = producto ? String(producto.id) : "";
  formulario.elements.namedItem("nombre").value = producto?.nombre || "";
  formulario.elements.namedItem("categoria").value = producto?.categoria || "camisas";
  formulario.elements.namedItem("audiencia").value = producto?.audiencia || "mujer";
  formulario.elements.namedItem("precio").value = Number.isFinite(producto?.precio) ? String(producto.precio) : "";
  formulario.elements.namedItem("disponibilidad").value = producto?.disponibilidad || "Disponible";
  formulario.elements.namedItem("etiqueta").value = producto?.etiqueta || "";
  formulario.elements.namedItem("ref").value = producto?.ref || `SR-${String(Math.max(0, ...productos.map((item) => item.id)) + 1).padStart(3, "0")}`;
  formulario.elements.namedItem("material").value = producto?.material || "Material por confirmar";
  formulario.elements.namedItem("fit").value = producto?.fit || "Corte por confirmar";
  formulario.elements.namedItem("tallas").value = (producto?.tallas || []).join(", ");
  formulario.elements.namedItem("tallasAgotadas").value = (producto?.tallasAgotadas || []).join(", ");
  formulario.elements.namedItem("stock").checked = producto ? producto.stock : true;
  formulario.elements.namedItem("colorNombre").value = producto?.colorNombre || "Consultar";
  formulario.elements.namedItem("colorHex").value = /^#[0-9A-Fa-f]{6}$/.test(producto?.colorHex)
    ? producto.colorHex
    : "#C5A059";
  formulario.elements.namedItem("descripcion").value = producto?.detalles?.[0] || "";
  formulario.elements.namedItem("cuidados").value = producto?.cuidados?.join("\n") || "Consultar cuidados en la etiqueta de la prenda.";
  const imagenActual = producto?.imagenes?.[0] || "";
  const imagenData = /^data:image\/[a-z0-9.+-]+;base64,/i.test(imagenActual) ? imagenActual : "";
  formulario.elements.namedItem("imagenUrl").value = imagenData ? "" : imagenActual;
  formulario.elements.namedItem("imagenBase64").value = imagenData;
  document.querySelector("#admin-image-file").value = "";
  document.querySelector("#admin-image-error").hidden = true;
  titulo.textContent = producto ? "Editar producto" : "Nuevo producto";
  actualizarVistaPreviaAdmin(imagenData || imagenActual);
  abrirModal("admin-product-modal");
}

async function guardarProductoAdmin(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const datos = new FormData(formulario);
  const idActual = String(datos.get("id") || "");
  const existente = idActual ? productos.find((item) => item.id === Number(idActual)) : null;
  const nombre = String(datos.get("nombre") || "").trim();
  const descripcion = String(datos.get("descripcion") || "").trim();
  const ref = String(datos.get("ref") || "").trim().replace(/^REF:\s*/i, "");
  const etiqueta = String(datos.get("etiqueta") || "").trim();
  const material = String(datos.get("material") || "").trim();
  const fit = String(datos.get("fit") || "").trim();
  const cuidados = String(datos.get("cuidados") || "").trim();
  const tallas = [...new Set(String(datos.get("tallas") || "").split(",").map((talla) => talla.trim()).filter(Boolean))];
  const tallasAgotadas = [...new Set(String(datos.get("tallasAgotadas") || "").split(",").map((talla) => talla.trim()).filter(Boolean))];
  const precioTexto = String(datos.get("precio") || "").trim();
  const precio = precioTexto ? Number(precioTexto) : undefined;

  if (idActual && !existente) {
    mostrarMensajeAdmin("El producto que intentas guardar ya no existe. Actualiza la lista e inténtalo de nuevo.", true);
    return;
  }
  if (!nombre || !descripcion || !ref || !material || !fit || !cuidados || (precioTexto && (!Number.isFinite(precio) || precio < 0))) {
    mostrarMensajeAdmin("Revisa el nombre, la referencia, el material, el ajuste, los cuidados, la descripción y el precio antes de guardar.", true);
    return;
  }
  if (tallasAgotadas.some((talla) => !tallas.includes(talla))) {
    mostrarMensajeAdmin("Cada talla agotada debe aparecer también en la lista de tallas disponibles.", true);
    return;
  }
  const slugNombre = crearSlug(nombre);
  if (productos.some((item) => item.id !== existente?.id && crearSlug(item.nombre) === slugNombre)) {
    mostrarMensajeAdmin("Ya existe un producto con ese nombre. Usa un nombre distinto para que su enlace sea único.", true);
    return;
  }

  const imagenBase64 = String(datos.get("imagenBase64") || "");
  if (imagenBase64 && (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(imagenBase64) || imagenBase64.length > MAX_IMAGE_FILE_SIZE * 1.5)) {
    mostrarMensajeAdmin("La imagen cargada no tiene un formato permitido o supera el límite de 2 MB.", true, "#admin-image-error");
    return;
  }

  let imagen;
  try {
    imagen = archivoImagenAdmin
      ? existente?.imagenes?.[0] || IMAGEN_RESPALDO
      : imagenBase64 || validarImagenAdmin(datos.get("imagenUrl"));
  } catch (error) {
    mostrarMensajeAdmin(error.message, true, "#admin-image-error");
    return;
  }

  const id = existente ? existente.id : Math.max(0, ...productos.map((item) => item.id)) + 1;
  const stock = datos.get("stock") === "true" && String(datos.get("disponibilidad")) !== "Agotado";
  const disponibilidad = stock ? String(datos.get("disponibilidad")) : "Agotado";
  const producto = {
    ...(existente || {}),
    id,
    ref,
    nombre,
    categoria: String(datos.get("categoria")),
    audiencia: String(datos.get("audiencia")),
    precio,
    etiqueta: etiqueta || null,
    material,
    fit,
    colorNombre: String(datos.get("colorNombre") || "Consultar").trim() || "Consultar",
    colorHex: String(datos.get("colorHex") || "#C5A059"),
    disponibilidad,
    stock,
    tallas,
    tallasAgotadas,
    imagenes: [imagen],
    detalles: [descripcion],
    cuidados: cuidados.split(/\r?\n/).map((linea) => linea.trim()).filter(Boolean),
    especificaciones: {
      ...(existente?.especificaciones || {}),
      Referencia: ref,
      Material: material,
      Ajuste: fit,
      Categoría: String(datos.get("categoria")) === "camisas"
        ? "Camisa / Blusa"
        : String(datos.get("categoria")) === "vestidos" ? "Vestido" : "Conjunto",
      Público: String(datos.get("audiencia")) === "hombre" ? "Hombre" : "Mujer"
    }
  };
  if (!supabaseClient || !sesionAdminActiva()) {
    mostrarMensajeAdmin("La sesión de Supabase no está activa. Vuelve a ingresar para guardar cambios.", true);
    return;
  }

  const archivoImagen = archivoImagenAdmin;
  const botonGuardar = document.querySelector("#admin-save-product");
  const inputImagen = document.querySelector("#admin-image-file");
  if (botonGuardar) botonGuardar.disabled = true;
  if (inputImagen) inputImagen.disabled = true;
  let rutaImagenSubida = "";
  let guardadoEnTabla = false;
  try {
    if (archivoImagen) {
      const resultadoImagen = await subirImagenProducto(archivoImagen, id);
      imagen = resultadoImagen.publicUrl;
      rutaImagenSubida = resultadoImagen.rutaStorage;
      producto.imagenes = [imagen];
    }

    let filaGuardada;
    if (existente) {
      const cambios = productoParaSupabase(producto);
      delete cambios.id;
      const { data, error } = await supabaseClient
        .from("productos")
        .update(cambios)
        .eq("id", existente.id)
        .select()
        .single();
      if (error) throw error;
      filaGuardada = data;
    } else {
      const { data, error } = await supabaseClient
        .from("productos")
        .insert([productoParaSupabase(producto)])
        .select()
        .single();
      if (error) throw error;
      filaGuardada = data;
    }

    guardadoEnTabla = true;
    const productoGuardado = productoDesdeSupabase(filaGuardada);
    productos = existente
      ? productos.map((item) => item.id === existente.id ? productoGuardado : item)
      : [...productos, productoGuardado];
    avisoAdminSupabase = "";
    limpiarSeleccionImagenAdmin();
    renderizarRuta();
  } catch (error) {
    if (rutaImagenSubida && !guardadoEnTabla) {
      try {
        const { error: errorLimpieza } = await supabaseClient.storage
          .from("productos")
          .remove([rutaImagenSubida]);
        if (errorLimpieza) console.error("No se pudo limpiar la imagen después de fallar el guardado del producto.", errorLimpieza);
      } catch (errorLimpieza) {
        console.error("No se pudo limpiar la imagen después de fallar el guardado del producto.", errorLimpieza);
      }
    }
    avisoAdminSupabase = obtenerMensajeErrorSupabase(
      error,
      "No se pudo subir la imagen o guardar la prenda. Comprueba el bucket productos y las políticas RLS de Storage y de la tabla productos."
    );
    mostrarMensajeAdmin(avisoAdminSupabase, true);
    if (botonGuardar) botonGuardar.disabled = false;
    if (inputImagen) inputImagen.disabled = false;
  }
}

function procesarImagenCargada(evento) {
  const archivo = evento.target.files?.[0];
  if (!archivo) {
    limpiarSeleccionImagenAdmin();
    return;
  }
  const archivoInput = evento.target;
  limpiarSeleccionImagenAdmin();

  if (!archivo.type.startsWith("image/")) {
    archivoInput.value = "";
    mostrarMensajeAdmin("El archivo seleccionado no es una imagen.", true, "#admin-image-error");
    return;
  }
  if (archivo.size > MAX_IMAGE_FILE_SIZE) {
    archivoInput.value = "";
    mostrarMensajeAdmin("La imagen debe pesar 2 MB o menos para guardarse en el registro del catálogo.", true, "#admin-image-error");
    return;
  }

  archivoImagenAdmin = archivo;
  urlVistaPreviaImagenAdmin = URL.createObjectURL(archivo);
  const imagenData = document.querySelector("#admin-image-data");
  const urlInput = document.querySelector("#admin-image-url");
  if (imagenData) imagenData.value = "";
  if (urlInput) urlInput.value = "";
  actualizarVistaPreviaAdmin(urlVistaPreviaImagenAdmin);
  mostrarMensajeAdmin("", false, "#admin-image-error");
}

function limpiarSeleccionImagenAdmin() {
  archivoImagenAdmin = null;
  if (urlVistaPreviaImagenAdmin) URL.revokeObjectURL(urlVistaPreviaImagenAdmin);
  urlVistaPreviaImagenAdmin = "";
}

function renderizarRuta() {
  limpiarCarruselDestacadas();
  const ruta = obtenerRuta();
  if (ruta.tipo !== "admin") limpiarSeleccionImagenAdmin();
  selectedProductSize = "";

  switch (ruta.tipo) {
    case "inicio":
      app.innerHTML = renderInicio();
      document.title = "Casa de modas SORELLE | Cartagena";
      break;
    case "catalogo":
      app.innerHTML = renderCatalogo(ruta.categoria);
      document.title = ruta.categoria === "todos"
        ? "Catálogo | SORELLE"
        : `${obtenerCategoriaNombre(ruta.categoria)} | Catálogo | SORELLE`;
      break;
    case "producto":
      app.innerHTML = renderProducto(ruta.producto);
      document.title = `${ruta.producto.nombre} | SORELLE`;
      break;
    case "nosotros":
      app.innerHTML = renderNosotros();
      document.title = "Nosotros | SORELLE";
      break;
    case "contacto":
      app.innerHTML = renderContacto();
      document.title = "Contacto | SORELLE";
      break;
    case "admin":
      adminState.busqueda = "";
      app.innerHTML = supabaseClient && !sesionSupabaseVerificada
        ? renderAdminLoading()
        : sesionAdminActiva() ? renderAdminPanel() : renderAdminLogin();
      document.title = "Administración | SORELLE";
      break;
    default:
      app.innerHTML = renderNoEncontrado();
      document.title = "Página no encontrada | SORELLE";
  }

  actualizarNavegacion(ruta.tipo);
  actualizarEnlacesInternos();
  cerrarMenuMovil();
  cerrarPanelFiltros();
  if (ruta.tipo === "admin" && !sesionAdminActiva() && (!supabaseClient || sesionSupabaseVerificada)) {
    abrirModal("admin-login-modal");
  }
  if (ruta.tipo === "admin" && sesionAdminActiva() && catalogoSupabaseVacio) {
    window.setTimeout(() => {
      if (obtenerRuta().tipo === "admin") void poblarCatalogoInicialSupabase();
    }, 0);
  }
  if (avisoCatalogoSupabase && ruta.tipo === "catalogo") {
    app.insertAdjacentHTML(
      "afterbegin",
      `<p class="supabase-catalog-notice" role="alert">${escaparHtml(avisoCatalogoSupabase)}</p>`
    );
  }
  if (ruta.tipo === "inicio") iniciarCarruselDestacadas();
}

function navegarA(urlDestino) {
  const url = new URL(urlDestino, window.location.origin);
  if (url.origin !== window.location.origin) return;

  const destino = `${construirRutaApp(url.pathname)}${url.search}${url.hash}`;
  const actual = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (destino === actual) {
    cerrarMenuMovil();
    cerrarPanelFiltros();
    return;
  }

  window.history.pushState({}, "", destino);
  renderizarRuta();
  window.scrollTo(0, 0);
}

function seleccionarFotoGaleria(track, indice) {
  if (!track || !track.clientWidth) return;
  const cantidad = track.querySelectorAll(".gallery-slide").length;
  if (!cantidad) return;
  const indiceSeguro = (indice + cantidad) % cantidad;
  track.scrollTo({ left: indiceSeguro * track.clientWidth, behavior: "smooth" });
}

function moverFotoGaleria(direccion) {
  const track = document.querySelector(".gallery-track");
  if (!track || !track.clientWidth) return;
  const cantidad = track.querySelectorAll(".gallery-slide").length;
  const indiceActual = Math.round(track.scrollLeft / track.clientWidth);
  seleccionarFotoGaleria(track, indiceActual + direccion);
}

function actualizarIndicadorGaleria(track) {
  if (!track.clientWidth) return;
  const indice = Math.round(track.scrollLeft / track.clientWidth);
  track.parentElement.parentElement.querySelectorAll(".gallery-thumbnail").forEach((boton, botonIndex) => {
    const activo = botonIndex === indice;
    boton.classList.toggle("active", activo);
    boton.setAttribute("aria-pressed", String(activo));
  });
}

document.addEventListener("click", (evento) => {
  const objetivo = evento.target;
  if (!(objetivo instanceof Element)) return;

  const enlaceInterno = objetivo.closest("a[data-link]");
  if (enlaceInterno) {
    if (
      evento.defaultPrevented ||
      evento.button !== 0 ||
      evento.metaKey ||
      evento.ctrlKey ||
      evento.shiftKey ||
      evento.altKey ||
      enlaceInterno.target === "_blank" ||
      enlaceInterno.hasAttribute("download")
    ) return;

    const url = new URL(enlaceInterno.href, window.location.href);
    if (url.origin !== window.location.origin) return;

    evento.preventDefault();
    navegarA(url.href);
    return;
  }

  if (objetivo.closest(".menu-toggle")) {
    const abierto = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!abierto));
    menuToggle.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
    navLinks.classList.toggle("is-open", !abierto);
    return;
  }

  const accion = objetivo.closest("[data-action]");
  if (!accion) return;

  switch (accion.dataset.action) {
    case "toggle-filters":
      alternarPanelFiltros(accion.getAttribute("aria-expanded") !== "true");
      break;
    case "close-filters":
      cerrarPanelFiltros();
      break;
    case "filter-category": {
      const categoria = accion.dataset.category;
      navegarA(categoria === "todos" ? "/catalogo" : `/catalogo/${encodeURIComponent(categoria)}`);
      break;
    }
    case "filter-size":
      catalogState.talla = catalogState.talla === accion.dataset.size ? "" : accion.dataset.size;
      catalogState.mostrarTodos = false;
      document.querySelectorAll(".filter-size-button").forEach((boton) => {
        const activo = boton.dataset.size === catalogState.talla;
        boton.classList.toggle("active", activo);
        boton.setAttribute("aria-pressed", String(activo));
      });
      actualizarResultadosCatalogo();
      break;
    case "clear-filters":
      catalogState.busqueda = "";
      catalogState.talla = "";
      catalogState.mostrarTodos = false;
      document.querySelector("#filter-search").value = "";
      document.querySelectorAll(".filter-size-button").forEach((boton) => {
        boton.classList.remove("active");
        boton.setAttribute("aria-pressed", "false");
      });
      actualizarResultadosCatalogo();
      break;
    case "show-more":
      catalogState.mostrarTodos = true;
      actualizarResultadosCatalogo();
      break;
    case "featured-previous":
      desplazarCarruselDestacadas(-1);
      break;
    case "featured-next":
      desplazarCarruselDestacadas(1);
      break;
    case "set-columns":
      actualizarColumnasCatalogo(Number(accion.dataset.columns));
      break;
    case "toggle-favorite": {
      const activo = accion.getAttribute("aria-pressed") !== "true";
      accion.classList.toggle("active", activo);
      accion.setAttribute("aria-pressed", String(activo));
      accion.setAttribute("aria-label", `${activo ? "Quitar" : "Añadir"} ${accion.dataset.productName || "prenda"} ${activo ? "de" : "a"} favoritos`);
      accion.textContent = activo ? "♥" : "♡";
      break;
    }
    case "select-size":
      if (accion.disabled) return;
      selectedProductSize = accion.dataset.size;
      document.querySelectorAll(".size-button").forEach((boton) => {
        const seleccionado = boton === accion;
        boton.classList.toggle("active", seleccionado);
        boton.setAttribute("aria-pressed", String(seleccionado));
      });
      document.querySelector(".editorial-order-button").disabled = false;
      document.querySelector(".editorial-order-button").setAttribute("aria-disabled", "false");
      break;
    case "product-order": {
      const producto = productos.find((item) => obtenerSlug(item) === accion.dataset.productSlug);
      if (!producto) {
        console.error(`No se encontró el producto asociado al slug "${accion.dataset.productSlug}".`);
        return;
      }
      if (!producto.stock || (producto.tallas.length && (
        !selectedProductSize ||
        !producto.tallas.includes(selectedProductSize) ||
        producto.tallasAgotadas.includes(selectedProductSize)
      ))) return;
      window.open(
        crearUrlWhatsApp(producto, selectedProductSize, !producto.tallas.length),
        "_blank",
        "noopener,noreferrer"
      );
      break;
    }
    case "gallery-slide": {
      const track = document.querySelector(".gallery-track");
      seleccionarFotoGaleria(track, Number(accion.dataset.index));
      break;
    }
    case "gallery-previous":
      moverFotoGaleria(-1);
      break;
    case "gallery-next":
      moverFotoGaleria(1);
      break;
    case "open-size-guide":
      abrirModal("size-guide-modal");
      break;
    case "open-faq":
      abrirModal("faq-modal");
      break;
    case "close-modal":
      cerrarModal(accion);
      break;
    case "go-admin":
      navegarA("/admin");
      window.scrollTo(0, 0);
      break;
    case "admin-cancel":
    case "admin-back-store":
      navegarA("/");
      break;
    case "admin-logout":
      void cerrarSesionAdmin();
      break;
    case "admin-new-product":
      abrirEditorProducto();
      break;
    case "admin-edit-product":
      abrirEditorProducto(Number(accion.dataset.productId));
      break;
    case "admin-delete-product": {
      const id = Number(accion.dataset.productId);
      void eliminarProductoAdmin(id);
      break;
    }
    case "admin-close-product-modal":
      limpiarSeleccionImagenAdmin();
      cerrarModal(accion);
      break;
    default:
      break;
  }
});

document.addEventListener("input", (evento) => {
  if (evento.target.matches("#filter-search")) {
    catalogState.busqueda = evento.target.value;
    catalogState.mostrarTodos = false;
    actualizarResultadosCatalogo();
    return;
  }
  if (evento.target.matches("#admin-product-search")) {
    adminState.busqueda = evento.target.value;
    actualizarListadoAdmin();
    return;
  }
  if (evento.target.matches("#admin-image-url")) {
    limpiarSeleccionImagenAdmin();
    const imagenData = document.querySelector("#admin-image-data");
    const archivo = document.querySelector("#admin-image-file");
    if (imagenData) imagenData.value = "";
    if (archivo) archivo.value = "";
    try {
      actualizarVistaPreviaAdmin(validarImagenAdmin(evento.target.value));
    } catch (error) {
      actualizarVistaPreviaAdmin("");
    }
  }
});

document.addEventListener("change", (evento) => {
  if (!evento.target.matches("#catalog-sort")) return;
  catalogState.ordenar = evento.target.value;
  catalogState.mostrarTodos = false;
  actualizarResultadosCatalogo();
});

document.addEventListener("submit", (evento) => {
  if (evento.target.matches("#admin-login-form")) {
    void iniciarSesionAdmin(evento);
    return;
  }

  if (evento.target.matches("#admin-product-form")) {
    void guardarProductoAdmin(evento).catch((error) => {
      avisoAdminSupabase = obtenerMensajeErrorSupabase(error, "Ocurrió un error inesperado al guardar la prenda.");
      mostrarMensajeAdmin(avisoAdminSupabase, true);
    });
    return;
  }

  if (!evento.target.matches("#contact-form")) return;
  evento.preventDefault();

  const datos = new FormData(evento.target);
  const nombre = String(datos.get("nombre") || "").trim();
  const telefono = String(datos.get("telefono") || "").trim();
  const mensaje = String(datos.get("mensaje") || "").trim();
  const texto = [
    `Hola Casa de modas SORELLE, mi nombre es ${nombre}.`,
    telefono ? `Mi teléfono es ${telefono}.` : "",
    mensaje
  ].filter(Boolean).join(" ");

  window.open(`https://wa.me/573012125605?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
});

document.addEventListener("change", (evento) => {
  if (evento.target.matches("#admin-image-file")) {
    procesarImagenCargada(evento);
  }
});

document.addEventListener("cancel", (evento) => {
  if (evento.target.id === "admin-login-modal") {
    evento.preventDefault();
    navegarA("/");
  }
}, true);

document.addEventListener("scroll", (evento) => {
  if (evento.target instanceof Element && evento.target.matches(".gallery-track")) {
    actualizarIndicadorGaleria(evento.target);
  }
}, true);

document.addEventListener("touchstart", (evento) => {
  const pista = evento.target instanceof Element ? evento.target.closest(".gallery-track") : null;
  if (!pista || !evento.changedTouches.length) return;
  galleryTouch = { pista, x: evento.changedTouches[0].clientX };
}, { passive: true });

document.addEventListener("touchend", (evento) => {
  if (!galleryTouch || !evento.changedTouches.length) return;
  const desplazamiento = evento.changedTouches[0].clientX - galleryTouch.x;
  if (Math.abs(desplazamiento) > 45) {
    seleccionarFotoGaleria(galleryTouch.pista, Math.round(galleryTouch.pista.scrollLeft / galleryTouch.pista.clientWidth) + (desplazamiento < 0 ? 1 : -1));
  }
  galleryTouch = null;
}, { passive: true });

document.addEventListener("mousedown", (evento) => {
  const pista = evento.target instanceof Element ? evento.target.closest(".gallery-track") : null;
  if (!pista || evento.button !== 0) return;
  galleryDrag = { pista, x: evento.clientX, scrollLeft: pista.scrollLeft };
  pista.classList.add("is-dragging");
  evento.preventDefault();
});

document.addEventListener("mousemove", (evento) => {
  if (!galleryDrag) return;
  galleryDrag.pista.scrollLeft = galleryDrag.scrollLeft - (evento.clientX - galleryDrag.x);
});

function finalizarArrastreGaleria() {
  galleryDrag?.pista.classList.remove("is-dragging");
  galleryDrag = null;
}

document.addEventListener("mouseup", finalizarArrastreGaleria);

document.addEventListener("keydown", (evento) => {
  if (!(evento.target instanceof Element) || !evento.target.matches(".gallery-track")) return;
  if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
    evento.preventDefault();
    moverFotoGaleria(evento.key === "ArrowRight" ? 1 : -1);
  }
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    cerrarMenuMovil();
    cerrarPanelFiltros();
  }
});

window.addEventListener("blur", finalizarArrastreGaleria);

window.addEventListener("popstate", () => {
  renderizarRuta();
  window.scrollTo(0, 0);
});

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

restaurarRuta404();
renderizarRuta();

if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange((eventoAuth, sesion) => {
    sesionAdmin = sesion;
    sesionSupabaseVerificada = true;
    avisoAdminSupabase = "";
    if (obtenerRuta().tipo === "admin") {
      renderizarRuta();
      if (sesionAdminActiva()) {
        window.setTimeout(() => {
          if (obtenerRuta().tipo !== "admin") return;
          if (eventoAuth === "INITIAL_SESSION" || eventoAuth === "SIGNED_IN") {
            void cargarProductosSupabase();
          } else {
            void poblarCatalogoInicialSupabase();
          }
        }, 0);
      }
    }
  });
  void cargarProductosSupabase();
  void verificarSesionSupabase();
}
