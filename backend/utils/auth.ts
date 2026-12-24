import jwt from "jsonwebtoken";
import "dotenv/config";
import type { Request, Response, NextFunction } from "express";

// La clave se lee de la variable de entorno JWT_SECRET (ver backend/.env).
// El valor de acá abajo es solo un respaldo para que el proyecto no explote
// si alguien se olvida de configurar el .env, pero NO debe usarse en producción.
const JWT_SECRET = process.env.JWT_SECRET || "cambia-esta-clave-en-produccion";
const EXPIRA_EN = "8h";

export type PayloadAdmin = {
  id: number;
  usuario: string;
};

/**
 * Genera un token JWT para un administrador ya autenticado.
 */
export function generarToken(admin: PayloadAdmin): string {
  return jwt.sign(admin, JWT_SECRET, { expiresIn: EXPIRA_EN });
}

export interface RequestConAdmin extends Request {
  admin?: PayloadAdmin;
}

/**
 * Middleware que protege una ruta: exige un header
 * "Authorization: Bearer <token>" con un JWT válido.
 * Si el token es correcto, agrega `req.admin` con los datos del admin.
 */
export function verificarAdmin(
  req: RequestConAdmin,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No autorizado: falta iniciar sesión" });
  }

  const token = header.slice(7);

  try {
    const payload = jwt.verify(token, JWT_SECRET) as PayloadAdmin;
    req.admin = payload;
    next();
  } catch {
    return res
      .status(401)
      .json({ error: "No autorizado: la sesión expiró o el token es inválido" });
  }
}
