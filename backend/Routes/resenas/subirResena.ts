import type { Request, Response } from "express";
import e from "express";
import db from "../../dbconnection.ts";

const router = e.Router();

router.post("/resenas", (req: Request, res: Response) => {
  const { libro_id, estrellas, device_id } = req.body;

  if (!libro_id || !estrellas) {
    return res.json({ success: false, error: "Faltan datos" });
  }

  if (estrellas < 1 || estrellas > 5) {
    return res.json({ success: false, error: "La calificación debe ser de 1 a 5 estrellas" });
  }

  // Si viene device_id, se limita a una reseña por dispositivo y libro:
  // si ese dispositivo ya calificó este libro, se actualiza su voto
  // en vez de sumar una reseña nueva (gracias al índice único
  // idx_resena_unica_dispositivo creado en la migración).
  if (device_id) {
    db.run(
      `INSERT INTO resenas (libro_id, estrellas, device_id)
       VALUES (?, ?, ?)
       ON CONFLICT(libro_id, device_id)
       DO UPDATE SET estrellas = excluded.estrellas, fecha = datetime('now')`,
      [libro_id, estrellas, device_id],
      function (err) {
        if (err) return res.json({ success: false, error: err.message });
        res.json({ success: true });
      }
    );
    return;
  }

  // Sin device_id (compatibilidad hacia atrás) simplemente se inserta.
  db.run(
    "INSERT INTO resenas (libro_id, estrellas) VALUES (?, ?)",
    [libro_id, estrellas],
    function (err) {
      if (err) return res.json({ success: false, error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

export default router;
