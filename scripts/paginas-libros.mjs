// Crea una página por libro (dist/libro/ID/) para Google Merchant. Corre después de vite build.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const SITIO = "https://vilcanelson.github.io/tienda-pueblos-originarios";
const libros = JSON.parse(readFileSync("public/data/libros.json", "utf8"));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const urls = [];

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
<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script></head>
<body style="font-family:sans-serif;max-width:640px;margin:24px auto;padding:0 16px">
<p><a href="../../">Librería Pueblos Originarios</a></p>
<h1>${esc(nombre)}</h1>
<p style="font-size:1.6em"><strong>${l.precio ? "$ " + l.precio.toLocaleString("es-AR") : "Consultar precio"}</strong></p>
<p>${hay ? "Disponible" : "Sin stock"} · Usado</p>
<p>${esc(desc)}</p>
<p>Retiralo en 27 de Abril 272, Córdoba Capital. Lunes a viernes de 9:30 a 19:30, sábados de 10 a 14.</p>
<p><a href="../../devoluciones.html">Política de devoluciones</a></p>
</body></html>`);
  urls.push(url);
}
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`Páginas de libros: ${urls.length}`);
