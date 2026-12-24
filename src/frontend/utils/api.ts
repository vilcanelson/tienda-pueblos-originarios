/** true en la versión publicada en GitHub Pages: solo lectura, sin servidor. */
export const ESTATICO = import.meta.env.MODE === "pages";

/** Dirección para LEER datos: la API en tu compu, o un archivo .json en GitHub Pages. */
export const urlDatos = (ruta: string) =>
  ESTATICO ? `${import.meta.env.BASE_URL}data/${ruta}.json` : `/api/${ruta}`;
