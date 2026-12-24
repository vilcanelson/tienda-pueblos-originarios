import e from "express";
import type { Response } from "express";
import db from "../dbconnection.ts";
import { verificarAdmin } from "../utils/auth.ts";

const router = e.Router();
const campos = ["nombre", "descripcion", "precio", "cantidad", "ubicacion", "recomendado"];
const responder = (res: Response) => (err: Error | null) =>
  err ? res.status(500).json({ error: err.message }) : res.json({ success: true });

for (const [ruta, tabla] of [["/ubicaciones", "ubicaciones"], ["/categorias-productos", "categorias_productos"]]) {
  router.get(ruta, (_req, res) => {
    db.all(`SELECT nombre, descripcion FROM ${tabla}`, [], (err, filas: any[]) =>
      err ? res.status(500).json({ error: err.message }) : res.json(filas));
  });
  router.post(ruta, verificarAdmin, (req, res) => {
    const nombre = String(req.body.nombre ?? "").trim();
    if (!nombre) return res.status(400).json({ error: "Falta el nombre" });
    const descripcion = String(req.body.descripcion ?? "").trim();
    db.run(`INSERT INTO ${tabla} (nombre, descripcion) VALUES (?, ?)
      ON CONFLICT(nombre) DO UPDATE SET descripcion = excluded.descripcion`, [nombre, descripcion], responder(res));
  });
}
for (const [ruta, tabla, items] of [["/ubicaciones", "ubicaciones", "libros"],
  ["/categorias-productos", "categorias_productos", "productos"]]) {
  router.put(ruta, verificarAdmin, (req, res) => {
    const { anterior, descripcion } = req.body;
    const nombre = String(req.body.nombre ?? "").trim();
    if (!nombre) return res.status(400).json({ error: "Falta el nombre" });
    db.run(`UPDATE ${tabla} SET nombre = ?, descripcion = ? WHERE nombre = ?`, [nombre, descripcion, anterior], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      db.run(`UPDATE ${items} SET ubicacion = ? WHERE ubicacion = ?`, [nombre, anterior], responder(res));
    });
  });
  router.delete(ruta, verificarAdmin, (req, res) => {
    const { nombre } = req.body;
    db.run(`UPDATE ${items} SET ubicacion = NULL WHERE ubicacion = ?`, [nombre], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      db.run(`DELETE FROM ${tabla} WHERE nombre = ?`, [nombre], responder(res));
    });
  });
}

router.get("/productos", (_req, res) => {
  db.all("SELECT * FROM productos", [], (err, filas) =>
    err ? res.status(500).json({ error: err.message }) : res.json(filas));
});
router.post("/productos", verificarAdmin, (req, res) => {
  if (!req.body.nombre) return res.status(400).json({ error: "Falta el nombre" });
  db.run(`INSERT INTO productos (${campos}) VALUES (?,?,?,?,?,?)`,
    campos.map((c) => req.body[c] ?? null), responder(res));
});
router.patch("/productos/:id", verificarAdmin, (req, res) => {
  const usados = campos.filter((c) => req.body[c] !== undefined);
  if (!usados.length) return res.status(400).json({ error: "Nada para actualizar" });
  db.run(`UPDATE productos SET ${usados.map((c) => c + " = ?")} WHERE id = ?`,
    [...usados.map((c) => req.body[c]), req.params.id], responder(res));
});
router.delete("/productos/:id", verificarAdmin, (req, res) => {
  db.run("DELETE FROM productos WHERE id = ?", [req.params.id], responder(res));
});

export default router;
