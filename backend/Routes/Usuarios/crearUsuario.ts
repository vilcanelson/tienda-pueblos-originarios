import e from "express";
import db from "../../dbconnection.ts";
import type { Request, Response } from "express";
import { capitalizarNombre, estaVacio } from "../../utils/texto.ts";
import { verificarAdmin } from "../../utils/auth.ts";

const router = e.Router()

router.post("/usuarios", verificarAdmin, (req: Request, res: Response) => {
  const { nombre, dni } = req.body;

  if (estaVacio(nombre) || estaVacio(dni)) {
    res.status(400).json({ error: "Faltan datos: nombre y DNI son obligatorios" });
    return;
  }

  const nombreFormateado = capitalizarNombre(nombre);
  const dniFormateado = dni.trim();

  db.run(
    `INSERT INTO usuarios (nombre, dni)
     VALUES (?, ?)`,
    [nombreFormateado, dniFormateado],
    function (err) {
      if (err) {
        console.error("INSERT ERROR:", err.message);
        res.status(500).json({ error: err.message });
        return;
      }

      res.json({ success: true, id: this.lastID });
    }
  );
});

export default router