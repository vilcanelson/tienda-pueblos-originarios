import type { Request, Response } from "express";
import e from "express";
import db from "../../dbconnection.ts";
import { verificarAdmin } from "../../utils/auth.ts";

const router = e.Router()

// Protegida: la lista de usuarios contiene DNI, es dato sensible.
router.get("/usuarios", verificarAdmin, (_req: Request, res: Response) => {
  db.all("SELECT * FROM usuarios", [], (err, rows) => {
    if (err) {
      console.error("DB ERROR:", err.message);
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(rows);
  });
});

export default router;