import { ESTATICO } from "./api.ts";
// Manejo de la sesión del administrador en el navegador.
// El token se guarda en localStorage y se manda en el header
// "Authorization" de cada pedido a una ruta protegida del backend.

const TOKEN_KEY = "biblioteca_token";
const ADMIN_KEY = "biblioteca_admin";

export type AdminInfo = {
  id: number;
  usuario: string;
};

export function guardarSesion(token: string, admin: AdminInfo) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}

export function cerrarSesion() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export function obtenerToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function obtenerAdmin(): AdminInfo | null {
  const raw = localStorage.getItem(ADMIN_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminInfo;
  } catch {
    return null;
  }
}

export function estaAutenticado(): boolean {
  if (ESTATICO) return false;
  return !!obtenerToken();
}

/**
 * Devuelve los headers a mandar en un fetch protegido, agregando
 * el Authorization: Bearer <token> si hay una sesión activa.
 */
export function headersAutenticados(
  extra: Record<string, string> = {}
): Record<string, string> {
  const token = obtenerToken();
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
