import e from "express";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import db from "../../dbconnection.ts";
import { generarToken } from "../../utils/auth.ts";

const router = e.Router();

// Login de administrador. Es la ÚNICA vía de inicio de sesión de la app:
// no existe registro ni login para usuarios normales.
router.post("/login", (req: Request, res: Response) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ error: "Faltan usuario y/o contraseña" });
  }

  db.get(
    `SELECT * FROM admins WHERE usuario = ?`,
    [String(usuario).trim()],
    (err, admin: any) => {
      if (err) {
        console.error("LOGIN ERROR:", err.message);
        return res.status(500).json({ error: err.message });
      }

      if (!admin) {
        return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
      }

      const passwordValida = bcrypt.compareSync(password, admin.password_hash);

      if (!passwordValida) {
        return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
      }

      const token = generarToken({ id: admin.id, usuario: admin.usuario });

      res.json({
        success: true,
        token,
        admin: { id: admin.id, usuario: admin.usuario },
      });
    }
  );
});

export default router;
