// Utilidades de validación/formato de texto para el frontend.

// Conectores que en español se mantienen en minúscula dentro de un nombre,
// salvo que sean la primera palabra (ej: "Rosa de los Santos", "Juan de la Cruz").
const CONECTORES = new Set(["de", "del", "la", "las", "los", "y"]);

/**
 * Normaliza un nombre o apellido: recorta espacios, colapsa espacios
 * múltiples y pone en mayúscula la primera letra de cada palabra
 * (excepto conectores como "de", "del", "la", "los", "y", salvo que
 * sean la primera palabra).
 *
 * Ejemplos:
 *  "tiago dean"        -> "Tiago Dean"
 *  "GAEL   gallo"       -> "Gael Gallo"
 *  "juan de la cruz"    -> "Juan de la Cruz"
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

      // Soporta nombres compuestos con guion, ej: "maria-jose" -> "Maria-Jose"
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

/** Devuelve true si el texto, luego de recortar espacios, está vacío. */
export function estaVacio(texto: string): boolean {
  return texto.trim().length === 0;
}
