import type { Request, Response } from "express";
import e from "express";
import db from "../../dbconnection.ts";

const router = e.Router();

router.get("/resenas/:libro_id", (req: Request, res: Response) => {
  const { libro_id } = req.params;
  db.get(
    "SELECT AVG(estrellas) as promedio, COUNT(*) as cantidad FROM resenas WHERE libro_id = ?",
    [libro_id],
    (err, row: any) => {
      if (err) return res.json({ error: err.message });
      res.json({ promedio: row.promedio ?? 0, cantidad: row.cantidad ?? 0 });
    }
  );
});

export default router;
