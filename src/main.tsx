import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import LandingPage from './frontend/paginas/LandingPage.tsx'
import PaginaLibros from './frontend/paginas/PaginaLibros.tsx'
import PaginaProductos from './frontend/paginas/PaginaProductos.tsx'
import PaginaLogin from "./frontend/paginas/PaginaLogin.tsx"
import { ModalProvider } from "./frontend/componentes/Modal.tsx"

import './frontend/css/index.css'
import { ESTATICO } from "./frontend/utils/api.ts"

// GitHub Pages no entiende rutas como /libros al recargar: ahí se usa /#/libros
const Router = ESTATICO ? HashRouter : BrowserRouter


createRoot(document.getElementById('root')!).render(
  <StrictMode>
     <Router>
      <ModalProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin" element={<PaginaLogin />} />
          <Route path="/libros" element={<PaginaLibros />} />
          <Route path="/productos" element={<PaginaProductos />} />
        </Routes>
      </ModalProvider>
    </Router>
  </StrictMode>,
)
