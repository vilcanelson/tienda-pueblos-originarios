import { useEffect, useState } from "react";
import "../css/PaginaLibros.css";
import { useModal } from "../componentes/Modal.tsx";
import BarraSesion from "../componentes/BarraSesion.tsx";
import BarraLateral from "../componentes/BarraLateral.tsx";
import { estaAutenticado, headersAutenticados } from "../utils/auth.ts";
import TituloSeccion from "../componentes/TituloSeccion.tsx";
import { useUbicaciones, SIN } from "../utils/ubicaciones.ts";

import { urlDatos } from "../utils/api.ts";

const URL = "/api/productos";
type Producto = { id: number; nombre: string; descripcion: string | null; precio: number | null;
  cantidad: number; ubicacion: string | null; recomendado: number };

export default function PaginaProductos() {
  const { alertar, confirmar, pedirFormulario } = useModal();
  const isAdmin = estaAutenticado();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState<string | null>(null);
  const [activo, setActivo] = useState<number | null>(null);
  const { lista, categorias, agregar, descripciones, editar: editarCategoria, eliminar: eliminarCategoria } = useUbicaciones(productos, "categorias-productos");

  const cargar = () => fetch(urlDatos("productos")).then((r) => r.json()).then(setProductos);
  useEffect(() => { cargar(); }, []);

  const enviar = async (metodo: string, id?: number, datos?: object) => {
    const res = await fetch(id ? `${URL}/${id}` : URL, {
      method: metodo,
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: datos && JSON.stringify(datos),
    });
    if (!res.ok) await alertar("No se pudo guardar. Probá iniciar sesión de nuevo.");
    cargar();
  };

  const editar = async (p?: Producto) => {
    const v = await pedirFormulario([
      { nombre: "nombre", etiqueta: "Nombre", valor: p?.nombre ?? "", requerido: true },
      { nombre: "descripcion", etiqueta: "Descripción", valor: p?.descripcion ?? "" },
      { nombre: "precio", etiqueta: "Precio", valor: String(p?.precio ?? ""), tipo: "number" },
      { nombre: "cantidad", etiqueta: "Cantidad", valor: String(p?.cantidad ?? 1), tipo: "number" },
      { nombre: "ubicacion", etiqueta: "Categoría", valor: p?.ubicacion ?? (categoria && categoria !== SIN ? categoria : ""), lista },
    ], { titulo: p ? "Editar producto" : "Agregar producto", textoConfirmar: "Guardar" });
    if (!v) return;
    await enviar(p ? "PATCH" : "POST", p?.id, {
      ...v, precio: v.precio === "" ? null : Number(v.precio), cantidad: Number(v.cantidad),
    });
  };

  const borrar = async (id: number) => {
    if (await confirmar("¿Eliminar este producto?", { peligro: true, textoConfirmar: "Eliminar" }))
      await enviar("DELETE", id);
  };

  const limpiar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const visibles = productos.filter((p) =>
    (categoria === null || (p.ubicacion || SIN) === categoria) &&
    limpiar(`${p.nombre} ${p.descripcion ?? ""}`).includes(limpiar(search)));

  return (
    <div className="pagina-libros">
      <BarraLateral categorias={categorias} total={productos.length} seleccionada={categoria}
        onSeleccionar={setCategoria} onAgregar={agregar} />
      <BarraSesion />
      {isAdmin && (
        <button className="boton-minecraft" style={{ margin: 20 }} onClick={() => editar()}>+ Agregar producto</button>
      )}
      <form className="search-container" onSubmit={(e) => e.preventDefault()}>
        <input className="search-input" placeholder="Buscar producto..." value={search}
          onChange={(e) => setSearch(e.target.value)} />
        <button type="submit" className="search-button">🔍</button>
      </form>
      <TituloSeccion categoria={categoria} descripcion={descripciones[categoria ?? ""]} onEditar={editarCategoria} onEliminar={eliminarCategoria} />
      <div className="results-container">
        {visibles.map((p) => (
          <div key={p.id} className={`book-card${activo === p.id ? " active" : ""}`}
            onClick={() => setActivo(activo === p.id ? null : p.id)}>
            {!!p.recomendado && (
        <div><strong>Recomendado</strong><div style={{ color: "#f1c40f", fontSize: 22 }} aria-label="5 estrellas">★★★★★</div></div>
      )}
            {[["Nombre", p.nombre], ["Descripción", p.descripcion || "—"],
              ["Precio", p.precio == null ? "—" : `$${p.precio.toLocaleString("es-AR")}`],
              ["Categoría", p.ubicacion || SIN], ["Stock", p.cantidad > 0 ? "Sí" : "No"]].map(([k, val]) => (
              <div key={k} className="card-section">
                <span className="label">{k}</span>
                <p className="value">{val}</p>
              </div>
            ))}
            {isAdmin && (
              <div className="card-extra" onClick={(e) => e.stopPropagation()}>
                <label className="extra-item">
                  Recomendado: {p.recomendado ? "ON" : "OFF"}
                  <input type="checkbox" role="switch" checked={!!p.recomendado}
                    onChange={(e) => enviar("PATCH", p.id, { recomendado: e.target.checked ? 1 : 0 })} />
                </label>
                <button className="boton-minecraft" onClick={() => editar(p)}>Editar</button>
                <button className="boton-minecraft" onClick={() => borrar(p.id)}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
