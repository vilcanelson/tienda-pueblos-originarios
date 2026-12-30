import { useState } from "react";
import { Link } from "react-router-dom";
import { estaAutenticado } from "../utils/auth.ts";
import "../css/BarraLateral.css";
import logo from "../css/logo.jpg";

export type CategoriaConteo = { nombre: string; cantidad: number };

type Props = {
  categorias: CategoriaConteo[];
  total: number;
  seleccionada: string | null;
  onSeleccionar: (categoria: string | null) => void;
  onAgregar: () => void;
};

type Seccion = "categorias" | "sobremi";

/**
 * Barra lateral con dos secciones desplegables:
 *  - Categorías: lista de categorías de libros (click para filtrar).
 *  - Sobre mí: texto de presentación de la librería.
 * Un click en el título de la sección la abre; otro click la cierra.
 */
export default function BarraLateral({
  categorias,
  total,
  seleccionada,
  onSeleccionar,
  onAgregar,
}: Props) {
  const [abierta, setAbierta] = useState<Seccion | null>("categorias");
  const [movilVisible, setMovilVisible] = useState(false);

  const alternar = (seccion: Seccion) =>
    setAbierta((prev) => (prev === seccion ? null : seccion));

  const elegir = (categoria: string | null) => {
    onSeleccionar(categoria);
    setMovilVisible(false);
  };

  return (
    <>
      <button
        className="barra-lateral-toggle"
        aria-label="Abrir menú"
        onClick={() => setMovilVisible((v) => !v)}
      >
        ☰
      </button>

      <aside className={`barra-lateral${movilVisible ? " visible" : ""}`}>
        <h2 className="barra-lateral-titulo"></h2>

        <img
  src={logo}
  alt="Imagen de la barra lateral"
  style={{ width: "100%", borderRadius: 8, marginBottom: 12 }}
/>

        <nav style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
          <Link to="/libros" className="boton-minecraft">Libros</Link>
          <Link to="/productos" className="boton-minecraft">Otros productos</Link>
        </nav>

        <section className="barra-seccion">
          <button
            className={`barra-seccion-boton${abierta === "categorias" ? " abierta" : ""}`}
            onClick={() => alternar("categorias")}
            aria-expanded={abierta === "categorias"}
          >
            <span>Categorías</span>
            <span className="flecha">▾</span>
          </button>

          {abierta === "categorias" && (
            <ul className="barra-lista">
              <li>
                <button
                  className={seleccionada === null ? "activa" : ""}
                  onClick={() => elegir(null)}
                >
                  Todos los libros <span className="conteo">{total}</span>
                </button>
              </li>
              {categorias.map((c) => (
                <li key={c.nombre}>
                  <button
                    className={seleccionada === c.nombre ? "activa" : ""}
                    onClick={() => elegir(c.nombre)}
                  >
                    {c.nombre} <span className="conteo">{c.cantidad}</span>
                  </button>
                </li>
              ))}
              {estaAutenticado() && (
                <li><button onClick={onAgregar}>+ Agregar categoría</button></li>
              )}
            </ul>
          )}
        </section>

        <section className="barra-seccion">
          <button
            className={`barra-seccion-boton${abierta === "sobremi" ? " abierta" : ""}`}
            onClick={() => alternar("sobremi")}
            aria-expanded={abierta === "sobremi"}
          >
            <span>Quiénes somos</span>
            <span className="flecha">▾</span>
          </button>

          {abierta === "sobremi" && (
            <div className="barra-sobre-mi">
              {/* TODO: reemplazá este texto por tu presentación */}
              <p>
                Somos un espacio de encuentro y discusión sobre los derechos y la realidad de pueblos originarios. También vendemos libros nuevos y usados, piedras protectoras, sahumerios, cerámica, ropa de diseño indigena, wiphalas, instrumentos étnicos, pinturas, cuadros y vinilos.
              </p>
              <p>
Ubicación
Calle 27 de Abril 272

casi Belgrano frente al cine Córdoba

Córdoba-Capital

Horario
lunes—viernes

9:30 a 19:30

sábado de 10 a 14 hs

Contacto
@tienda.pueblosoriginarios

(11) 36164751


podes encontrar entrevistas sobre pueblos originarios hecho por nosotros en https://www.youtube.com/@NelsonVilca

podes encontrar info de nuestras investigaciones sobre pueblos originarios

https://agenciadenoticiaspueblosoriginarios.wordpress.com/


hacemos ceremonias todos los años, en plaza roberto cisneros en calle 9 de julio al 1800, el 21 de Junio el Inti Raymi (Solsticio de invierno) desde las 12 hs hasta las 15 hs y el 1 de agosto desde las 12 hs hasta las 18 hs.


podes encontrar entrevistas sobre pueblos originarios hecho por nosotros en https://www.youtube.com/@NelsonVilca

podes encontrar info de nuestras investigaciones sobre pueblos originarios

https://agenciadenoticiaspueblosoriginarios.wordpress.com              
</p>
            </div>
          )}
        </section>
      </aside>

      {movilVisible && (
        <div className="barra-lateral-fondo" onClick={() => setMovilVisible(false)} />
      )}
    </>
  );
}
