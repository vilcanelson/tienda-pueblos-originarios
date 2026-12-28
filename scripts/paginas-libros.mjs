// Crea una página por libro (dist/libro/ID/) para Google Merchant. Corre después de vite build.
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const SITIO = "https://vilcanelson.github.io/tienda-pueblos-originarios";
const libros = JSON.parse(readFileSync("public/data/libros.json", "utf8"));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const urls = [];
mkdirSync("dist", { recursive: true });
copyFileSync("src/frontend/css/logo.jpg", "dist/logo.jpg");

for (const l of libros) {
  const url = `${SITIO}/libro/${l.id}/`;
  const nombre = l.autor ? `${l.titulo} - ${l.autor}` : l.titulo;
  const desc = [`Libro usado: ${l.titulo}.`, l.autor && `Autor: ${l.autor}.`, l.editorial && `Editorial: ${l.editorial}.`, l.genero && `Género: ${l.genero}.`].filter(Boolean).join(" ");
  const hay = l.cantidad > 0;
  const datos = {
    "@context": "https://schema.org", "@type": ["Product", "Book"], name: nombre, description: desc, sku: String(l.id),
    ...(l.editorial && { brand: { "@type": "Brand", name: l.editorial } }),
    ...(l.precio && { offers: { "@type": "Offer", url, price: l.precio, priceCurrency: "ARS",
      availability: `https://schema.org/${hay ? "InStock" : "OutOfStock"}`, itemCondition: "https://schema.org/UsedCondition" } }),
  };
  mkdirSync(`dist/libro/${l.id}`, { recursive: true });
  writeFileSync(`dist/libro/${l.id}/index.html`, `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(nombre)} | Librería Pueblos Originarios</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<style>
*{box-sizing:border-box}body{margin:0;background:#fdf8e6;color:#222;font:17px/1.55 "Source Sans 3",system-ui,sans-serif}
.guarda{height:18px;background:repeating-linear-gradient(90deg,#c0392b 0 24px,#f2b51d 24px 48px,#1f8a70 48px 72px,#d6336c 72px 96px,#16356b 96px 120px)}
main{max-width:600px;margin:auto;padding:20px 16px 40px;text-align:center}
.logo img{max-width:100%;height:auto;mix-blend-mode:multiply}
article{background:#fff;border:3px solid #16356b;outline:5px solid #f2b51d;border-radius:6px;margin:16px 5px 28px;padding:28px 22px}
h1,h2{font-family:Alegreya,Georgia,serif;color:#16356b;line-height:1.2;margin:0}
h1{font-size:2rem;overflow-wrap:anywhere}h2{font-size:1.2rem;margin-top:24px}.autor{margin:6px 0 0;font-size:1.2rem}
.compra{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px;margin:22px 0}
.compra strong{background:#f2b51d;color:#16356b;font:800 2rem Alegreya,Georgia,serif;padding:4px 20px;border-radius:4px}
.hay{color:#146b55;font-weight:700}.no{color:#c0392b;font-weight:700}
dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;text-align:left;margin:0;border-top:1px solid #ddd;padding-top:18px}
dt{color:#555}dd{margin:0}a{color:#16356b}
nav{display:flex;flex-direction:column;align-items:center;gap:14px}
.boton{background:#16356b;color:#fff;text-decoration:none;font-weight:700;padding:12px 26px;border-radius:4px}
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700;800&family=Source+Sans+3:wght@400;700&display=swap">
<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script></head>
<body>
<div class="guarda"></div>
<main>
<a class="logo" href="../../"><img src="../../logo.jpg" alt="Tienda Pueblos Originarios" width="180" height="145"></a>
<article>
<h1>${esc(l.titulo)}</h1>
${l.autor ? `<p class="autor">${esc(l.autor)}</p>` : ""}
<div class="compra"><strong>${l.precio ? "$ " + l.precio.toLocaleString("es-AR") : "Consultar precio"}</strong>
<span class="${hay ? "hay" : "no"}">${hay ? "Disponible" : "Sin stock"}</span></div>
<dl>${[["Editorial", l.editorial], ["Género", l.genero], ["Tema", l.tema], ["Año", l.anio], ["Estado", "Usado"]]
  .filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
<h2>Retiralo en la tienda</h2>
<p>27 de Abril 272, Córdoba Capital<br>Lunes a viernes de 9:30 a 19:30, sábados de 10 a 14</p>
</article>
<nav><a class="boton" href="../../">Ver más libros</a> <a href="../../devoluciones.html">Política de devoluciones</a></nav>
</main>
</body></html>`);
  urls.push(url);
}
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`Páginas de libros: ${urls.length}`);
