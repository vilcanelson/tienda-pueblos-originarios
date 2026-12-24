import e from "express";
import db from "../../dbconnection.ts";
import type { Request, Response } from "express";
import { verificarAdmin } from "../../utils/auth.ts";

const router = e.Router()

router.delete("/usuarios/:id", verificarAdmin, (req: Request, res: Response) => {
  const id = req.params.id;

  db.run("DELETE FROM usuarios WHERE id = ?", [id], function (err) {
    if (err) {
      console.error("DELETE ERROR:", err.message);
      res.status(500).json({ error: err.message });
      return;
    }

    res.json({ success: true });
  });
});

export default router