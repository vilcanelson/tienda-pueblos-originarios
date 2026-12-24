import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../css/style.css";
import "../css/Login.css";
import { guardarSesion } from "../utils/auth.ts";

const API_URL = "/api";

export default function PaginaLogin() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const iniciarSesion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!usuario.trim() || !password) {
      setError("Completá usuario y contraseña.");
      return;
    }

    setCargando(true);

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: usuario.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "No se pudo iniciar sesión.");
        return;
      }

      guardarSesion(data.token, data.admin);
      navigate("/");
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="Index-Body login-body">
      <form className="login-box" onSubmit={iniciarSesion}>
        <h1>Ingreso de administrador</h1>
        <p className="login-subtitulo">
          Solo para administradores. Si sos un usuario que quiere ver libros
          o dejar una reseña, no necesitás iniciar sesión.
        </p>

        <label className="login-label">
          Usuario
          <input
            type="text"
            className="login-input"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
          />
        </label>

        <label className="login-label">
          Contraseña
          <input
            type="password"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        {error && <p className="login-error">{error}</p>}

        <button type="submit" className="boton-minecraft" disabled={cargando}>
          {cargando ? "Ingresando..." : "Ingresar"}
        </button>

        <Link to="/" className="login-volver">
          ← Volver al inicio
        </Link>
      </form>
    </div>
  );
}
