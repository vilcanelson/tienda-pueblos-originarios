# Publicar en GitHub Pages

## Primera vez
1. Creá un repositorio en GitHub.
2. En la carpeta del proyecto:

       git init -b main
       git add .
       git commit -m "Primera versión"
       git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
       git push -u origin main

3. En el repositorio: Settings > Pages > Source: **GitHub Actions**.
4. En la pestaña Actions, corré "Publicar en GitHub Pages" (Run workflow) si falló el primer intento.

Usá `git` y no "Upload files" de la web: así se respeta el .gitignore.

## Cada vez que cambies libros o productos
Editá en tu compu como administradora (`npm run server` y `npm run dev`) y después:

    npm run exportar
    git add public/data
    git commit -m "Actualizo el catálogo"
    git push
