import { useEffect, useState } from "react";
import { useModal } from "../componentes/Modal.tsx";
import { headersAutenticados } from "./auth.ts";
import { urlDatos } from "./api.ts";

export const SIN = "Sin categoría";

export function useUbicaciones(items: { ubicacion: string | null }[], ruta = "ubicaciones") {
  const URL = `/api/${ruta}`;
  const { pedirFormulario, alertar, confirmar } = useModal();
  const [filas, setFilas] = useState<{ nombre: string; descripcion: string | null }[]>([]);
  const lista = filas.map((f) => f.nombre);
  const descripciones = Object.fromEntries(filas.map((f) => [f.nombre, f.descripcion ?? ""]));
  const cargar = () => fetch(urlDatos(ruta)).then((r) => r.json()).then(setFilas);
  useEffect(() => { cargar(); }, []);

  const guardar = async (nombre: string, descripcion: string) => {
    const res = await fetch(URL, {
      method: "POST",
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: JSON.stringify({ nombre, descripcion }),
    });
    if (res.ok) cargar();
    else await alertar("No se pudo guardar la categoría. Probá iniciar sesión de nuevo.");
  };

  const agregar = async () => {
    const v = await pedirFormulario([
      { nombre: "nombre", etiqueta: "Nombre", valor: "", requerido: true },
      { nombre: "descripcion", etiqueta: "Descripción", valor: "" },
    ], { titulo: "Agregar categoría", textoConfirmar: "Guardar" });
    if (!v) return;
    const nombre = v.nombre.trim();
    if (lista.includes(nombre)) return alertar("Esa categoría ya existe.");
    if (nombre) await guardar(nombre, v.descripcion);
  };

  const cambiar = async (method: "PUT" | "DELETE", datos: object) => {
    const res = await fetch(URL, {
      method,
      headers: headersAutenticados({ "Content-Type": "application/json" }),
      body: JSON.stringify(datos),
    });
    if (res.ok) window.location.reload();
    else await alertar("No se pudo guardar el cambio. Revisá la sesión de administrador.");
  };

  const editar = async (anterior: string) => {
    const v = await pedirFormulario([
      { nombre: "nombre", etiqueta: "Nombre", valor: anterior, requerido: true },
      { nombre: "descripcion", etiqueta: "Descripción", valor: descripciones[anterior] ?? "" },
    ], { titulo: "Editar categoría", textoConfirmar: "Guardar" });
    if (!v) return;
    const nombre = v.nombre.trim();
    if (nombre !== anterior && lista.includes(nombre)) return alertar("Esa categoría ya existe.");
    await cambiar("PUT", { anterior, nombre, descripcion: v.descripcion });
  };

  const eliminar = async (nombre: string) => {
    const ok = await confirmar(`¿Eliminar la categoría "${nombre}"? Lo que tenga adentro pasa a "Sin categoría".`,
      { peligro: true, textoConfirmar: "Eliminar" });
    if (ok) await cambiar("DELETE", { nombre });
  };

  const contar = (n: string) => items.filter((i) => (i.ubicacion || SIN) === n).length;
  const categorias = [...lista].sort((a, b) => a.localeCompare(b, "es", { numeric: true }))
    .map((nombre) => ({ nombre, cantidad: contar(nombre) }));
  if (contar(SIN)) categorias.push({ nombre: SIN, cantidad: contar(SIN) });

  return { lista, categorias, agregar, descripciones, editar, eliminar };
}
