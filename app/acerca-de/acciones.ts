"use server";

import { Resend } from "resend";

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

  const fallo = error("No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos.");

  // Read the variables and create the client here, not when the module loads,
  // so the build and CI work without a key.
  const clave = process.env.RESEND_API_KEY;
  const destino = process.env.CONTACTO_DESTINO;
  const faltan = [!clave && "RESEND_API_KEY", !destino && "CONTACTO_DESTINO"].filter(Boolean);
  if (!clave || !destino) {
    console.error(`[contacto] Falta la variable de entorno: ${faltan.join(", ")}`);
    return fallo;
  }

  try {
    const resend = new Resend(clave);
    const { error: errorResend } = await resend.emails.send({
      from: "Arcade Vault <onboarding@resend.dev>",
      to: destino,
      replyTo: valores.correo,
      subject: `Arcade Vault · Contacto de ${valores.nombre}`,
      text: `Nombre: ${valores.nombre}\nCorreo: ${valores.correo}\nMensaje: ${valores.mensaje}`,
    });
    if (errorResend) {
      // The error object carries the name and message from Resend, never the key.
      console.error("[contacto] Resend rechazó el envío:", errorResend.name, errorResend.message);
      return fallo;
    }
  } catch (e) {
    console.error("[contacto] Error al llamar a Resend:", e instanceof Error ? e.message : e);
    return fallo;
  }

  return { estado: "enviado", nombre: valores.nombre };
}
