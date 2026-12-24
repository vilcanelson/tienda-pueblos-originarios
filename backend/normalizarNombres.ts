// Script de una sola vez para corregir los nombres de usuarios ya cargados
// en la base (por ejemplo "tiago dean" -> "Tiago Dean"). No modifica la
// estructura de la tabla, solo reescribe el campo "nombre" con el mismo
// formato que ahora aplican crearUsuario.ts y editarUsuario.ts.
//
// Cómo correrlo (desde la carpeta backend/):
//   npx tsx normalizarNombres.ts
//
// Es seguro ejecutarlo más de una vez: si un nombre ya está bien
// formateado, no cambia nada.

import db from "./dbconnection.ts";
import { capitalizarNombre } from "./utils/texto.ts";

type UsuarioRow = { id: number; nombre: string };

db.all("SELECT id, nombre FROM usuarios", [], (err, rows: UsuarioRow[]) => {
  if (err) {
    console.error("No se pudo leer la tabla usuarios:", err.message);
    process.exit(1);
  }

  const cambios = rows
    .map((u) => ({ id: u.id, antes: u.nombre, despues: capitalizarNombre(u.nombre) }))
    .filter((u) => u.antes !== u.despues);

  if (cambios.length === 0) {
    console.log("No hay nombres para corregir. Todo prolijo ✅");
    return;
  }

  console.log(`Corrigiendo ${cambios.length} nombre(s):`);
  cambios.forEach((c) => console.log(`  #${c.id}: "${c.antes}" -> "${c.despues}"`));

  db.serialize(() => {
    const stmt = db.prepare("UPDATE usuarios SET nombre = ? WHERE id = ?");

    cambios.forEach((c) => {
      stmt.run(c.despues, c.id);
    });

    stmt.finalize((finalizeErr) => {
      if (finalizeErr) {
        console.error("Error al guardar los cambios:", finalizeErr.message);
        process.exit(1);
      }
      console.log("Listo, base de datos actualizada.");
    });
  });
});
