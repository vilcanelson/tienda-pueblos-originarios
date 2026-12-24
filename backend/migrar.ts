// Script de migración: se ejecuta UNA VEZ para preparar la base de datos
// para el sistema de login de administradores y el límite de
// "1 reseña por dispositivo".
//
// Cómo correrlo (desde la carpeta backend/):
//   npx tsx migrar.ts
//
// Es seguro correrlo varias veces: usa CREATE TABLE IF NOT EXISTS y
// chequea si la columna ya existe antes de agregarla.

import sqlite3 from "sqlite3";

const dbPath = "./database.db";
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      creado TEXT DEFAULT (datetime('now'))
    )`,
    (err) => {
      if (err) console.error("❌ Error creando tabla admins:", err.message);
      else console.log("✅ Tabla 'admins' lista.");
    }
  );

  db.all(`PRAGMA table_info(resenas)`, [], (err, columnas: any[]) => {
    if (err) {
      console.error("❌ Error leyendo columnas de 'resenas':", err.message);
      return;
    }

    const tieneDeviceId = columnas.some((c) => c.name === "device_id");

    const crearIndice = () => {
      db.run(
        `CREATE UNIQUE INDEX IF NOT EXISTS idx_resena_unica_dispositivo
         ON resenas(libro_id, device_id)`,
        (err) => {
          if (err) console.error("❌ Error creando índice único:", err.message);
          else console.log("✅ Límite de 1 reseña por dispositivo activado.");
          db.close();
        }
      );
    };

    if (!tieneDeviceId) {
      db.run(`ALTER TABLE resenas ADD COLUMN device_id TEXT`, (err) => {
        if (err) {
          console.error("❌ Error agregando columna device_id:", err.message);
          db.close();
          return;
        }
        console.log("✅ Columna 'device_id' agregada a 'resenas'.");
        crearIndice();
      });
    } else {
      crearIndice();
    }
  });
});
