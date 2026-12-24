import type { Request, Response } from "express";
import e from "express";
import db from "../../dbconnection.ts";
import { capitalizarNombre, estaVacio } from "../../utils/texto.ts";
import { verificarAdmin } from "../../utils/auth.ts";

const router = e.Router()

router.patch("/usuarios/:id", verificarAdmin, (req: Request, res: Response) => {
  const id = req.params.id;
  const allowedFields = ["nombre", "dni"];

  const fields: string[] = [];
  const values: any[] = [];

  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      if (estaVacio(req.body[key])) {
        return res.status(400).json({ error: `El campo "${key}" no puede quedar vacío` });
      }

      const valor =
        key === "nombre"
          ? capitalizarNombre(req.body[key])
          : String(req.body[key]).trim();

      fields.push(`${key} = ?`)
      values.push(valor)
    }
  }

  if (fields.length === 0) {
    return res.status(400).json({ error: "No hay campos validos para actualizar" })
  }

  values.push(id)

  const query = `UPDATE usuarios SET ${fields.join(", ")} WHERE id = ?`

  db.run(query, values, function(err) {
    if (err) {
      console.error("Error al actualizar:", err.message);
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({ success: true });
  })
});

export default router