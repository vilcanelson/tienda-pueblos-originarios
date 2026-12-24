import sqlite3 from "sqlite3";

const dbPath = "./database.db"

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("DB ERROR:", err.message);
  } else {
    console.log("Connected to DB");
  }
});

export default db
// Cambios de la base (se aplican solos al arrancar)
db.serialize(() => {
  const listo = () => {}; // ignora "la columna ya existe"
  db.run("ALTER TABLE libros ADD COLUMN ubicacion TEXT", listo);
  db.run("ALTER TABLE libros ADD COLUMN recomendado INTEGER DEFAULT 0", listo);
  db.run("CREATE TABLE IF NOT EXISTS ubicaciones (nombre TEXT PRIMARY KEY)");
  db.run(`CREATE TABLE IF NOT EXISTS productos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL,
    descripcion TEXT, precio REAL, cantidad INTEGER DEFAULT 1, ubicacion TEXT, recomendado INTEGER DEFAULT 0)`);
  db.run("CREATE TABLE IF NOT EXISTS categorias_productos (nombre TEXT PRIMARY KEY)");
  db.run("INSERT OR IGNORE INTO categorias_productos (nombre) SELECT DISTINCT ubicacion FROM productos WHERE ubicacion <> ''");
});

db.serialize(() => {
  const listo = () => {}; // ignora "la columna ya existe"
  db.run("ALTER TABLE ubicaciones ADD COLUMN descripcion TEXT", listo);
  db.run("ALTER TABLE categorias_productos ADD COLUMN descripcion TEXT", listo);
});

// Ubicación física del libro (dato del administrador)
db.run("ALTER TABLE libros ADD COLUMN lugar TEXT", () => {});
