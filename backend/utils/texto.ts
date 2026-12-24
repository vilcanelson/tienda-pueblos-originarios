// Utilidades de validación/formato de texto compartidas por las rutas del backend.

const CONECTORES = new Set(["de", "del", "la", "las", "los", "y"]);

/**
 * Normaliza un nombre o apellido: recorta espacios, colapsa espacios
 * múltiples y pone en mayúscula la primera letra de cada palabra
 * (excepto conectores como "de", "del", "la", "los", "y", salvo que
 * sean la primera palabra). Misma lógica que el frontend, para que
 * los datos queden consistentes sin importar el origen de la carga.
 */
export function capitalizarNombre(texto: string): string {
  return texto
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((palabra, indice) => {
      if (!palabra) return palabra;

      const palabraMinuscula = palabra.toLocaleLowerCase("es-ES");

      if (indice > 0 && CONECTORES.has(palabraMinuscula)) {
        return palabraMinuscula;
      }

      return palabraMinuscula
        .split("-")
        .map((parte) =>
          parte
            ? parte.charAt(0).toLocaleUpperCase("es-ES") + parte.slice(1)
            : parte
        )
        .join("-");
    })
    .join(" ");
}

export function estaVacio(texto: unknown): boolean {
  return typeof texto !== "string" || texto.trim().length === 0;
}
