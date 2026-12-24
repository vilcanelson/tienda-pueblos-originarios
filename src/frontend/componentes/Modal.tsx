import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import "../css/Modal.css";

/* ===================== TIPOS ===================== */

export type CampoFormulario = {
  nombre: string;
  etiqueta: string;
  valor: string;
  tipo?: "text" | "number";
  requerido?: boolean;
  lista?: string[]; // si está, se muestra un desplegable
};

type OpcionesMensaje = {
  titulo?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  peligro?: boolean; // true = botón de acción en rojo (ej: eliminar)
};

type OpcionesTexto = OpcionesMensaje & {
  placeholder?: string;
};

type EstadoModal =
  | {
      tipo: "alerta";
      mensaje: string;
      opciones?: OpcionesMensaje;
    }
  | {
      tipo: "confirmacion";
      mensaje: string;
      opciones?: OpcionesMensaje;
    }
  | {
      tipo: "texto";
      mensaje: string;
      valorInicial: string;
      opciones?: OpcionesTexto;
    }
  | {
      tipo: "formulario";
      campos: CampoFormulario[];
      opciones?: OpcionesMensaje;
    };

type ModalContextType = {
  alertar: (mensaje: string, opciones?: OpcionesMensaje) => Promise<void>;
  confirmar: (mensaje: string, opciones?: OpcionesMensaje) => Promise<boolean>;
  pedirTexto: (
    mensaje: string,
    valorInicial?: string,
    opciones?: OpcionesTexto
  ) => Promise<string | null>;
  pedirFormulario: (
    campos: CampoFormulario[],
    opciones?: OpcionesMensaje
  ) => Promise<Record<string, string> | null>;
};

/* ===================== CONTEXTO ===================== */

const ModalContext = createContext<ModalContextType | null>(null);

export function useModal(): ModalContextType {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error("useModal debe usarse dentro de un <ModalProvider>");
  }
  return ctx;
}

/* ===================== PROVIDER ===================== */

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<EstadoModal | null>(null);
  const resolverRef = useRef<(valor: any) => void>(() => {});

  const alertar = useCallback((mensaje: string, opciones?: OpcionesMensaje) => {
    return new Promise<void>((resolve) => {
      resolverRef.current = () => resolve();
      setEstado({ tipo: "alerta", mensaje, opciones });
    });
  }, []);

  const confirmar = useCallback((mensaje: string, opciones?: OpcionesMensaje) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = (valor: boolean) => resolve(valor);
      setEstado({ tipo: "confirmacion", mensaje, opciones });
    });
  }, []);

  const pedirTexto = useCallback(
    (mensaje: string, valorInicial: string = "", opciones?: OpcionesTexto) => {
      return new Promise<string | null>((resolve) => {
        resolverRef.current = (valor: string | null) => resolve(valor);
        setEstado({ tipo: "texto", mensaje, valorInicial, opciones });
      });
    },
    []
  );

  const pedirFormulario = useCallback(
    (campos: CampoFormulario[], opciones?: OpcionesMensaje) => {
      return new Promise<Record<string, string> | null>((resolve) => {
        resolverRef.current = (valor: Record<string, string> | null) =>
          resolve(valor);
        setEstado({ tipo: "formulario", campos, opciones });
      });
    },
    []
  );

  const cerrar = useCallback((valor: any) => {
    resolverRef.current(valor);
    setEstado(null);
  }, []);

  return (
    <ModalContext.Provider
      value={{ alertar, confirmar, pedirTexto, pedirFormulario }}
    >
      {children}
      {estado && <VentanaModal estado={estado} onCerrar={cerrar} />}
    </ModalContext.Provider>
  );
}

/* ===================== VENTANA MODAL ===================== */

function VentanaModal({
  estado,
  onCerrar,
}: {
  estado: EstadoModal;
  onCerrar: (valor: any) => void;
}) {
  const [valorTexto, setValorTexto] = useState(
    estado.tipo === "texto" ? estado.valorInicial : ""
  );
  const [valoresFormulario, setValoresFormulario] = useState<
    Record<string, string>
  >(() => {
    if (estado.tipo === "formulario") {
      const iniciales: Record<string, string> = {};
      estado.campos.forEach((c) => (iniciales[c.nombre] = c.valor));
      return iniciales;
    }
    return {};
  });

  const primerCampoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    primerCampoRef.current?.focus();
    primerCampoRef.current?.select?.();

    const alPresionarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        manejarCancelar();
      }
    };

    window.addEventListener("keydown", alPresionarTecla);
    return () => window.removeEventListener("keydown", alPresionarTecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const opciones = "opciones" in estado ? estado.opciones : undefined;
  const esPeligro = opciones?.peligro ?? false;

  const manejarCancelar = () => {
    if (estado.tipo === "alerta") onCerrar(undefined);
    else if (estado.tipo === "confirmacion") onCerrar(false);
    else onCerrar(null);
  };

  const manejarConfirmar = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (estado.tipo === "alerta") onCerrar(undefined);
    else if (estado.tipo === "confirmacion") onCerrar(true);
    else if (estado.tipo === "texto") onCerrar(valorTexto);
    else if (estado.tipo === "formulario") onCerrar(valoresFormulario);
  };

  const titulo =
    opciones?.titulo ??
    (estado.tipo === "alerta"
      ? "Aviso"
      : estado.tipo === "confirmacion"
      ? "Confirmar"
      : estado.tipo === "formulario"
      ? "Editar datos"
      : "Ingresar dato");

  return (
    <div className="modal-overlay" onMouseDown={manejarCancelar}>
      <form
        className="modal-caja"
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={manejarConfirmar}
      >
        <h3 className="modal-titulo">{titulo}</h3>

        {(estado.tipo === "alerta" ||
          estado.tipo === "confirmacion" ||
          estado.tipo === "texto") && (
          <p className="modal-mensaje">{estado.mensaje}</p>
        )}

        {estado.tipo === "texto" && (
          <input
            ref={primerCampoRef}
            type="text"
            className="modal-input"
            value={valorTexto}
            placeholder={estado.opciones?.placeholder}
            onChange={(e) => setValorTexto(e.target.value)}
          />
        )}

        {estado.tipo === "formulario" && (
          <div className="modal-campos">
            {estado.campos.map((campo, i) => (
              <label key={campo.nombre} className="modal-campo">
                <span>{campo.etiqueta}</span>
                {campo.lista ? (
                  <select
                    value={valoresFormulario[campo.nombre] ?? ""}
                    onChange={(e) => setValoresFormulario((prev) => ({ ...prev, [campo.nombre]: e.target.value }))}
                  >
                    <option value="">Sin categoría</option>
                    {campo.lista.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                <input
                  ref={i === 0 ? primerCampoRef : undefined}
                  type={campo.tipo ?? "text"}
                  value={valoresFormulario[campo.nombre] ?? ""}
                  required={campo.requerido}
                  onChange={(e) =>
                    setValoresFormulario((prev) => ({
                      ...prev,
                      [campo.nombre]: e.target.value,
                    }))
                  }
                />
                )}
              </label>
            ))}
          </div>
        )}

        <div className="modal-botones">
          {estado.tipo !== "alerta" && (
            <button
              type="button"
              className="modal-boton modal-boton-cancelar"
              onClick={manejarCancelar}
            >
              {opciones?.textoCancelar ?? "Cancelar"}
            </button>
          )}

          <button
            type="submit"
            className={`modal-boton modal-boton-confirmar${
              esPeligro ? " modal-boton-peligro" : ""
            }`}
          >
            {opciones?.textoConfirmar ??
              (estado.tipo === "alerta" ? "Entendido" : "Aceptar")}
          </button>
        </div>
      </form>
    </div>
  );
}
