// NOTA: este componente no está importado/enrutado en ningún lado del proyecto
// (main.tsx no lo usa) y ya tenía bugs previos a este cambio: `API_URL`,
// `setLibros` y `setFiltered` no están definidos en este archivo. Se dejaron
// los prompt/alert convertidos al mismo estilo que el resto de la app para
// que, si en algún momento lo conectan, ya quede consistente — pero para que
// funcione de verdad falta pasarle `API_URL`, `setLibros` y `setFiltered` (por
// props o recibiendo el `useModal()` desde un <ModalProvider> por encima).
import { useModal } from "./Modal.tsx";

export default function AñadirLibros() {
    const { alertar, pedirFormulario } = useModal();

    const addLibro = async () => {
        const valores = await pedirFormulario(
            [
                { nombre: "titulo", etiqueta: "Título", valor: "", requerido: true },
                { nombre: "autor", etiqueta: "Autor", valor: "", requerido: true },
                { nombre: "isbn", etiqueta: "ISBN", valor: "" },
                { nombre: "editorial", etiqueta: "Editorial", valor: "" },
                { nombre: "tema", etiqueta: "Tema", valor: "" },
                { nombre: "cantidad", etiqueta: "Cantidad", valor: "1", tipo: "number" },
            ],
            { titulo: "Agregar libro", textoConfirmar: "Agregar" }
        );

        if (!valores) return;

        const { titulo, autor, isbn, editorial, tema } = valores;
        const cantidad = Number(valores.cantidad || "1");

        if (!titulo || !autor) {
            await alertar("Faltó título o autor, el libro no se subió.", {
                titulo: "Datos incompletos",
            });
            return;
        }

        const res = await fetch(`${API_URL}/libros`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titulo, autor, isbn, cantidad, editorial, tema }),
        });

        const data = await res.json();

        if (data.success) {
        const updated = await fetch(`${API_URL}/libros`).then((r) => r.json());
        setLibros(updated);
        setFiltered(updated);
        }
    };
}