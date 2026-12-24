import { useEffect, useState, useCallback } from "react";
import React from "react";
import "../css/PaginaLibros.css";
import { useModal } from "../componentes/Modal.tsx";
import { estaVacio } from "../utils/texto.ts";
import { estaAutenticado, headersAutenticados } from "../utils/auth.ts";
import TituloSeccion from "../componentes/TituloSeccion.tsx";
import { useUbicaciones, SIN } from "../utils/ubicaciones.ts";
import BarraSesion from "../componentes/BarraSesion.tsx";
import BarraLateral from "../componentes/BarraLateral.tsx";

import { urlDatos } from "../utils/api.ts";

const API_URL = "/api";

type Libro = {
  id: number;
  isbn: string;
  codigo: string | null;
  precio: number | null;
  anio: string | null;
  genero: string | null;
  titulo: string;
  autor: string;
  editorial: string;
  tema: string;
  ubicacion: string | null;
  recomendado: number;
  lugar: string | null;
  cantidad: number;
};

const formatearPrecio = (p: number | null | undefined) =>
  p === null || p === undefined ? "—" : `$${p.toLocaleString("es-AR")}`;

/* ===================== CARD (MEMO) ===================== */
const BookCard = React.memo(function BookCard({
  libro,
  active,
  toggleCard,
  editLibro,
  deleteLibro,
  updateCantidadLocal,
  updateCantidad,
  toggleRecomendado,
  isAdmin
}: any) {
  return (
    <div
      className={`book-card${active ? " active" : ""}`}
      onClick={() => toggleCard(libro.id)}
    >
      {!!libro.recomendado && (
        <div><strong>Recomendado</strong><div style={{ color: "#f1c40f", fontSize: 22 }} aria-label="5 estrellas">★★★★★</div></div>
      )}
      <div className="card-section">
        <span className="label">Nombre</span>
        <p className="value">{libro.titulo}</p>
      </div>

      <div className="card-section">
        <span className="label">Autor</span>
        <p className="value">{libro.autor}</p>
      </div>

      <div className="card-section">
        <span className="label">Precio</span>
        <p className="value">{formatearPrecio(libro.precio)}</p>
      </div>

      <div className="card-section">
        <span className="label">Categoría</span>
        <p className="value">{libro.ubicacion || SIN}</p>
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        <div className="card-section">
          <span className="label">Editorial</span>
          <p className="value">{libro.editorial}</p>
        </div>
        {isAdmin && (
          <div className="card-section">
            <span className="label">Ubicación</span>
            <p className="value">{libro.lugar || "—"}</p>
          </div>
        )}
      </div>

      <div className="card-extra">
        {isAdmin && (
          <div className="extra-item" onClick={(e) => e.stopPropagation()}>
            <label style={{ display: "flex", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" role="switch" checked={!!libro.recomendado}
                onChange={(e) => toggleRecomendado(libro.id, e.target.checked)} />
              Recomendado: {libro.recomendado ? "ON" : "OFF"}
            </label>
          </div>
        )}

        {(libro.genero || libro.anio || libro.codigo) && (
          <div className="extra-item">
            <span className="label">Detalle</span>
            <span style={{ fontSize: 13, color: "#444" }}>
              {[libro.codigo && `Cód. ${libro.codigo}`, libro.anio && `Año ${libro.anio}`, libro.genero]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
        )}

        <div className="extra-item">
          <span className="label">Stock</span>
          <span className={`stock-status ${libro.cantidad > 0 ? "available" : "out"}`}>
            ● {libro.cantidad > 0 ? "Sí" : "No"}
          </span>
        </div>

        {isAdmin && (
          <div className="extra-item">
            <span className="label">Cantidad</span>
            <input
              type="number"
              value={libro.cantidad ?? 0}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) =>
                updateCantidadLocal(libro.id, Number(e.target.value))
              }
              onBlur={(e) =>
                updateCantidad(libro.id, Number(e.target.value))
              }
              style={{ width: 60, textAlign: "center" }}
            />
          </div>
        )}

        {isAdmin && (
          <div className="extra-item" style={{ flexDirection: "row", gap: 8 }}>
            <button className="boton-minecraft" onClick={(e) => editLibro(libro, e)}>
              Editar
            </button>
            <button className="boton-minecraft" onClick={(e) => deleteLibro(libro.id, e)}>
              Eliminar
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

/* ===================== MAIN ===================== */
export default function PaginaLibros() {
  const { alertar, confirmar, pedirFormulario } = useModal();

  const isAdmin = estaAutenticado();

  const [libros, setLibros] = useState<Libro[]>([]);
  const [filtered, setFiltered] = useState<Libro[]>([]);
  const [search, setSearch] = useState("");
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [categoria, setCategoria] = useState<string | null>(null);
  const { lista, categorias, agregar, descripciones, editar: editarCategoria, eliminar: eliminarCategoria } = useUbicaciones(libros);

  /* ===================== LOAD (OPTIMIZADO) ===================== */
  useEffect(() => {
    let alive = true;

    fetch(urlDatos("libros"))
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data) || !alive) return;

        setLibros(data);
        setFiltered(data);

      });

    return () => {
      alive = false;
    };
  }, []);

  // Se muestran de a 60 para que la página no se trabe en el celular
  const [limite, setLimite] = useState(60);
  useEffect(() => { setLimite(60); }, [search, categoria]);

  /* ===================== SEARCH ===================== */
  useEffect(() => {
    const normalizar = (texto: string) =>
      texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const palabras = normalizar(search).split(/\s+/).filter(Boolean);

    const result = libros.filter((libro) => {
      if (categoria !== null && (libro.ubicacion || SIN) !== categoria) return false;

      const texto = normalizar(
        [libro.titulo, libro.autor, libro.tema, libro.editorial, libro.codigo,
          libro.isbn, libro.ubicacion, libro.genero, libro.anio]
          .filter(Boolean)
          .join(" ")
      );
      return palabras.every((palabra) => texto.includes(palabra));
    });

    setFiltered(result);
  }, [search, libros, categoria]);

  /* ===================== HANDLERS ===================== */
  const toggleCard = useCallback((id: number) => {
    setActiveCard((prev) => (prev === id ? null : id));
  }, []);

  const toggleRecomendado = useCallback(async (id: number, activo: boolean) => {
    const recomendado = activo ? 1 : 0;
    const res = await fetch(`${API_URL}/libros/${id}`, {
      method: "PATCH",
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: JSON.stringify({ recomendado })
    });
    if (!res.ok) return alertar("No se pudo guardar. Probá iniciar sesión de nuevo.");
    setLibros((prev) => prev.map((l) => (l.id === id ? { ...l, recomendado } : l)));
  }, [alertar]);

  const updateCantidad = useCallback(async (id: number, cantidad: number) => {
    await fetch(`${API_URL}/libros/${id}`, {
      method: "PATCH",
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: JSON.stringify({ cantidad })
    });
  }, []);

  const updateCantidadLocal = useCallback((id: number, val: number) => {
    setFiltered((prev) =>
      prev.map((l) => (l.id === id ? { ...l, cantidad: val } : l))
    );

    setLibros((prev) =>
      prev.map((l) => (l.id === id ? { ...l, cantidad: val } : l))
    );
  }, []);

  const addLibro = useCallback(async () => {
    const valores = await pedirFormulario(
      [
        { nombre: "titulo", etiqueta: "Título", valor: "", requerido: true },
        { nombre: "autor", etiqueta: "Autor", valor: "", requerido: true },
        { nombre: "precio", etiqueta: "Precio", valor: "", tipo: "number" },
        { nombre: "editorial", etiqueta: "Editorial", valor: "" },
        { nombre: "tema", etiqueta: "Tema", valor: "" },
        { nombre: "ubicacion", etiqueta: "Categoría", valor: "", lista },
        { nombre: "lugar", etiqueta: "Ubicación", valor: "" },
        { nombre: "cantidad", etiqueta: "Cantidad", valor: "1", tipo: "number" },
      ],
      { titulo: "Agregar libro", textoConfirmar: "Agregar" }
    );

    if (!valores) return;

    if (estaVacio(valores.titulo) || estaVacio(valores.autor)) {
      await alertar("Faltó título o autor, el libro no se subió.", {
        titulo: "Datos incompletos",
      });
      return;
    }

    const cantidad = Number(valores.cantidad || "1");
    if (Number.isNaN(cantidad)) {
      await alertar("La cantidad ingresada no es un número válido.", {
        titulo: "Dato inválido",
      });
      return;
    }

    const res = await fetch(`${API_URL}/libros`, {
      method: "POST",
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        titulo: valores.titulo.trim(),
        autor: valores.autor.trim(),
        precio: valores.precio.trim() === "" ? null : Number(valores.precio),
        editorial: valores.editorial.trim(),
        tema: valores.tema.trim(),
        cantidad,
        ubicacion: valores.ubicacion || null,
        lugar: valores.lugar || null,
      }),
    });

    const data = await res.json();

    if (data.success) {
      const actualizados = await fetch(`${API_URL}/libros`).then((r) => r.json());
      setLibros(actualizados);
      setFiltered(actualizados);
    } else {
      await alertar(data.error, { titulo: "No se pudo agregar el libro" });
    }
  }, [alertar, pedirFormulario, lista]);

  const deleteLibro = useCallback(async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();

    const confirmado = await confirmar(
      "¿Seguro que querés eliminar este libro? Esta acción no se puede deshacer.",
      { titulo: "Eliminar libro", textoConfirmar: "Eliminar", peligro: true }
    );
    if (!confirmado) return;

    const res = await fetch(`${API_URL}/libros/${id}`, { method: "DELETE", headers: headersAutenticados() });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      await alertar(data.error || "No se pudo eliminar el libro.", { titulo: "Error" });
      return;
    }

    setLibros((prev) => prev.filter((l) => l.id !== id));
    setFiltered((prev) => prev.filter((l) => l.id !== id));
  }, [confirmar, alertar]);

  const editLibro = useCallback(async (libro: Libro, e: React.MouseEvent) => {
    e.stopPropagation();

    const valores = await pedirFormulario(
      [
        { nombre: "titulo", etiqueta: "Título", valor: libro.titulo, requerido: true },
        { nombre: "autor", etiqueta: "Autor", valor: libro.autor },
        { nombre: "precio", etiqueta: "Precio", valor: libro.precio === null || libro.precio === undefined ? "" : String(libro.precio), tipo: "number" },
        { nombre: "editorial", etiqueta: "Editorial", valor: libro.editorial },
        { nombre: "tema", etiqueta: "Tema", valor: libro.tema },
        { nombre: "ubicacion", etiqueta: "Categoría", valor: libro.ubicacion ?? "", lista },
        { nombre: "lugar", etiqueta: "Ubicación", valor: libro.lugar ?? "" },
        { nombre: "cantidad", etiqueta: "Cantidad", valor: String(libro.cantidad), tipo: "number" },
      ],
      { titulo: "Editar libro", textoConfirmar: "Guardar" }
    );

    if (!valores) return;

    const cantidad = Number(valores.cantidad);
    if (Number.isNaN(cantidad)) {
      await alertar("La cantidad ingresada no es un número válido.", {
        titulo: "Dato inválido",
      });
      return;
    }

    const updates: Partial<Libro> = {};
    if (valores.titulo !== libro.titulo) updates.titulo = valores.titulo;
    if (valores.autor !== libro.autor) updates.autor = valores.autor;
    const precioNuevo = valores.precio.trim() === "" ? null : Number(valores.precio);
    if (precioNuevo !== (libro.precio ?? null)) updates.precio = precioNuevo;
    if (valores.editorial !== libro.editorial) updates.editorial = valores.editorial;
    if (valores.tema !== libro.tema) updates.tema = valores.tema;
    if (valores.ubicacion !== (libro.ubicacion ?? "")) updates.ubicacion = valores.ubicacion;
    if (valores.lugar !== (libro.lugar ?? "")) updates.lugar = valores.lugar;
    if (cantidad !== libro.cantidad) updates.cantidad = cantidad;

    if (Object.keys(updates).length === 0) return;

    const res = await fetch(`${API_URL}/libros/${libro.id}`, {
      method: "PATCH",
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: JSON.stringify(updates)
    });

    const data = await res.json();

    if (data.success) {
      setLibros((prev) =>
        prev.map((l) => (l.id === libro.id ? { ...l, ...updates } : l))
      );

      setFiltered((prev) =>
        prev.map((l) => (l.id === libro.id ? { ...l, ...updates } : l))
      );
    } else {
      await alertar(data.error, { titulo: "No se pudo actualizar el libro" });
    }
  }, [alertar, pedirFormulario, lista]);

  /* ===================== UI ===================== */
  return (
    <div className="pagina-libros">
      <BarraLateral
        categorias={categorias}
        total={libros.length}
        seleccionada={categoria}
        onSeleccionar={setCategoria}
        onAgregar={agregar}
      />
      <BarraSesion />

      {isAdmin && (
        <button className="boton-minecraft" style={{ margin: "20px" }} onClick={addLibro}>
          + Agregar libro
        </button>
      )}

      <form className="search-container" onSubmit={(e) => e.preventDefault()}>
        <input
          type="text"
          placeholder={categoria ? `Buscar en ${categoria}...` : "Buscar libro..."}
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit" className="search-button">🔍</button>
      </form>
      <TituloSeccion categoria={categoria} descripcion={descripciones[categoria ?? ""]} onEditar={editarCategoria} onEliminar={eliminarCategoria} />

      <div className="results-container">
        {filtered.slice(0, limite).map((libro) => (
          <BookCard
            key={libro.id}
            libro={libro}
            active={activeCard === libro.id}
            toggleCard={toggleCard}
            toggleRecomendado={toggleRecomendado}
            editLibro={editLibro}
            deleteLibro={deleteLibro}
            updateCantidadLocal={updateCantidadLocal}
            updateCantidad={updateCantidad}
            isAdmin={isAdmin}
          />
        ))}
      </div>
      {filtered.length > limite && (
        <button className="boton-minecraft" style={{ display: "block", margin: "20px auto" }}
          onClick={() => setLimite((n) => n + 60)}>Ver más libros</button>
      )}
    </div>
  );
}