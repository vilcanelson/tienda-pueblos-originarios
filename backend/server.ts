import express from "express";
import path from "node:path";
import "dotenv/config";

//autenticación
import login from "./Routes/Auth/login.ts"
import crearAdmin from "./Routes/Auth/crearAdmin.ts"

//libros
import pedirLibros from "./Routes/Libros/pedirLibros.ts"
import actualizarLibro from "./Routes/Libros/actualizarLibro.ts"
import subirLibro from "./Routes/Libros/subirLibro.ts"
import borrarLibro from "./Routes/Libros/borrarLibro.ts"

import tienda from "./Routes/tienda.ts"

const app = express();
app.use(express.json());

// CORS
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,PATCH,OPTIONS");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

// Autenticación (admins) //
// Login de administrador (única vía de inicio de sesión de la app)
app.use("/api", login)
// Crear nuevos administradores (requiere estar logueado)
app.use("/api", crearAdmin)

// Libros
// Pedir libros a la base de datos
app.use("/api", pedirLibros)

// Libros Admin //
// actualizar los libros al editarlos
app.use("/api", actualizarLibro)
// subir libros nuevos
app.use("/api", subirLibro)
// borrar libros
app.use("/api", borrarLibro)

// Ubicaciones y otros productos
app.use("/api", tienda)

// En producción, este mismo servidor entrega la página ya compilada (dist/)
const dist = path.resolve(import.meta.dirname, "../dist");
app.use(express.static(dist));
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api")) return next();
  res.sendFile(path.join(dist, "index.html"));
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Servidor en el puerto ${PORT}`);
});
