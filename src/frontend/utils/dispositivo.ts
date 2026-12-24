// Genera un identificador único para este dispositivo/navegador y lo
// guarda en localStorage. Se usa para limitar a "1 reseña por libro
// por dispositivo": no identifica a la persona, solo al navegador.
const DEVICE_KEY = "biblioteca_device_id";

export function obtenerDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);

  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_KEY, id);
  }

  return id;
}
