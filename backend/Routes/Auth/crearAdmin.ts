import e from "express";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import db from "../../dbconnection.ts";
import { verificarAdmin } from "../../utils/auth.ts";

const router = e.Router();

// Crear un nuevo administrador. Protegida: solo un admin ya logueado
// puede dar de alta a otro admin (no hay registro público).
router.post("/admins", verificarAdmin, (req: Request, res: Response) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ error: "Faltan usuario y/o contraseña" });
  }

  if (String(password).length < 6) {
    return res
      .status(400)
      .json({ error: "La contraseña debe tener al menos 6 caracteres" });
  }

  const hash = bcrypt.hashSync(password, 10);

  db.run(
    `INSERT INTO admins (usuario, password_hash) VALUES (?, ?)`,
    [String(usuario).trim(), hash],
    function (err) {
      if (err) {
        if (err.message.includes("UNIQUE")) {
          return res.status(409).json({ error: "Ese nombre de usuario ya existe" });
        }
        console.error("CREAR ADMIN ERROR:", err.message);
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, id: this.lastID });
    }
  );
});

export default router;
