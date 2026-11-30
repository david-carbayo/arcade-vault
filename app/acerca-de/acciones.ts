"use server";

export type EstadoContacto =
  | { estado: "inicial" }
  | { estado: "enviado"; nombre: string }
  | { estado: "error"; mensaje: string; valores: { nombre: string; correo: string; mensaje: string } };

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor.trim() : "";
}

export async function enviarContacto(
  _estadoPrevio: EstadoContacto,
  formData: FormData,
): Promise<EstadoContacto> {
  const valores = {
    nombre: texto(formData, "nombre"),
    correo: texto(formData, "correo"),
    mensaje: texto(formData, "mensaje"),
  };

  // Honeypot: people never see the "web" field, so only bots fill it in.
  // Answer as if it worked, without sending anything.
  if (texto(formData, "web") !== "") {
    return { estado: "enviado", nombre: valores.nombre };
  }

  const error = (mensaje: string): EstadoContacto => ({ estado: "error", mensaje, valores });

  if (valores.nombre.length < 1 || valores.nombre.length > 60) {
    return error("El nombre debe tener entre 1 y 60 caracteres.");
  }
  if (valores.correo.length > 254 || !FORMATO_CORREO.test(valores.correo)) {
    return error("El correo electrónico no es válido.");
  }
  if (valores.mensaje.length < 10 || valores.mensaje.length > 2000) {
    return error("El mensaje debe tener entre 10 y 2000 caracteres.");
  }

  // Step 4 sends the email with Resend here.
  return { estado: "enviado", nombre: valores.nombre };
}
