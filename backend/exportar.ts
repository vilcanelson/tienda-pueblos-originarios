// Copia a public/data solo lo que puede ver el público.
import { mkdirSync, writeFileSync } from "node:fs";
import db from "./dbconnection.ts";

const salida = new URL("../public/data/", import.meta.url);
mkdirSync(salida, { recursive: true });

const consultas = {
  "libros": "SELECT * FROM libros",
  "productos": "SELECT * FROM productos",
  "ubicaciones": "SELECT nombre, descripcion FROM ubicaciones",
  "categorias-productos": "SELECT nombre, descripcion FROM categorias_productos",
};

for (const [nombre, sql] of Object.entries(consultas)) {
  db.all(sql, [], (err, filas: any[]) => {
    if (err) throw err;
    for (const f of filas) {
      delete f.lugar; delete f.seccion; // la ubicación en el local es solo para administradores
      if ("cantidad" in f) f.cantidad = f.cantidad > 0 ? 1 : 0; // solo hay / no hay
    }
    writeFileSync(new URL(`${nombre}.json`, salida), JSON.stringify(filas));
    console.log(`${nombre}: ${filas.length}`);
  });
}
