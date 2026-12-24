import sqlite3 from "sqlite3";

const dbPath = "./database.db"

const db = new sqlite3.Database(dbPath);

db.run(
  `CREATE TABLE IF NOT EXISTS resenas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    libro_id INTEGER NOT NULL,
    estrellas INTEGER NOT NULL CHECK(estrellas BETWEEN 1 AND 5),
    fecha TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (libro_id) REFERENCES libros(id) ON DELETE CASCADE
  )`,
  (err) => {
    if (err) {
      console.error("Error creando tabla:", err.message);
    } else {
      console.log("Tabla 'resenas' creada correctamente.");
    }
    db.close();
  }
);
