import { estaAutenticado } from "../utils/auth.ts";
import { SIN } from "../utils/ubicaciones.ts";

type Props = { categoria: string | null; descripcion?: string; onEditar: (nombre: string) => void;
  onEliminar: (nombre: string) => void };

export default function TituloSeccion({ categoria, descripcion, onEditar, onEliminar }: Props) {
  if (!categoria) return null;
  return (
    <div style={{ textAlign: "center", margin: "16px auto", padding: 12, maxWidth: 700,
      color: "white", textShadow: "0 2px 6px rgba(0,0,0,0.8)" }}>
      <h2 style={{ margin: 0, fontSize: 44, color: "white" }}>{categoria}</h2>
      {descripcion && <p style={{ margin: "8px 0 0", fontSize: 24, color: "white" }}>{descripcion}</p>}
      {estaAutenticado() && categoria !== SIN && (
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 12 }}>
          <button className="boton-minecraft" onClick={() => onEditar(categoria)}>Editar categoría</button>
          <button className="boton-minecraft" onClick={() => onEliminar(categoria)}>Eliminar categoría</button>
        </div>
      )}
    </div>
  );
}
