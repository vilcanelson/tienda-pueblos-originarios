import { Link, Navigate } from "react-router-dom";
import "../css/style.css"
import BarraSesion from "../componentes/BarraSesion.tsx";
import { estaAutenticado } from "../utils/auth.ts";


export default function LandingPage() {
  // Los usuarios normales no tienen nada que hacer en esta página:
  // solo pueden ver libros, así que van directo ahí. Los botones de
  // Usuarios y Préstamos son exclusivos de administradores logueados.
  if (!estaAutenticado()) {
    return <Navigate to="/libros" replace />;
  }

  return (
    <div className="Index-Body">
      <BarraSesion />
      <div className="contenedor-botones">
        <Link to="/libros" className="boton-minecraft">libros</Link>
        <Link to="/productos" className="boton-minecraft">otros productos</Link>
      </div>
    </div>
  )
}
