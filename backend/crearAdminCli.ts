// Script para crear un administrador desde la terminal (pensado sobre
// todo para crear el PRIMER admin, ya que no hay registro público).
//
// Cómo usarlo (desde la carpeta backend/, después de correr migrar.ts):
//   npx tsx crearAdminCli.ts nombre_usuario contraseña
//
// Ejemplo:
//   npx tsx crearAdminCli.ts admin miClaveSegura123

import bcrypt from "bcryptjs";
import sqlite3 from "sqlite3";

const dbPath = "./database.db";
const db = new sqlite3.Database(dbPath);

const usuario = process.argv[2];
const password = process.argv[3];

if (!usuario || !password) {
  console.log("Uso: npx tsx crearAdminCli.ts <usuario> <contraseña>");
  process.exit(1);
}

if (password.length < 6) {
  console.log("❌ La contraseña debe tener al menos 6 caracteres.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);

db.run(
  `INSERT INTO admins (usuario, password_hash) VALUES (?, ?)`,
  [usuario.trim(), hash],
  function (err) {
    if (err) {
      console.error("❌ Error creando admin:", err.message);
    } else {
      console.log(`✅ Administrador '${usuario}' creado con id ${this.lastID}.`);
      console.log("   Ya podés iniciar sesión con este usuario yendo a /admin en la app.");
    }
    db.close();
  }
);
