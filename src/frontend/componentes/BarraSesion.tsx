import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "../css/Login.css";
import { ESTATICO } from "../utils/api.ts";
import { estaAutenticado, obtenerAdmin, cerrarSesion } from "../utils/auth.ts";

/** Arriba a la derecha: acceso de administrador, o usuario y cierre de sesión. */
export default function BarraSesion() {
  const navigate = useNavigate();
  const [logueado, setLogueado] = useState(estaAutenticado());

  useEffect(() => {
    setLogueado(estaAutenticado());
  }, []);

  if (ESTATICO) return null;

  if (!logueado) {
    return (
      <div className="sesion-admin-barra">
        <button onClick={() => navigate("/admin")}>Administrador</button>
      </div>
    );
  }

  const admin = obtenerAdmin();

  return (
    <div className="sesion-admin-barra">
      <span>👤 {admin?.usuario ?? "Admin"}</span>
      <button
        onClick={() => {
          cerrarSesion();
          setLogueado(false);
          navigate("/");
        }}
      >
        Cerrar sesión
      </button>
    </div>
  );
}
