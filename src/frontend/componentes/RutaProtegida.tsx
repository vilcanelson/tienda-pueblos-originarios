import type { JSX } from "react";
import { Navigate } from "react-router-dom";
import { estaAutenticado } from "../utils/auth.ts";

/**
 * Envuelve una página que solo debe ser accesible para administradores
 * logueados. Si no hay sesión, redirige a /admin.
 */
export default function RutaProtegida({ children }: { children: JSX.Element }) {
  if (!estaAutenticado()) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
