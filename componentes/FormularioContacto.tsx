"use client";

import { useActionState, useState, type FormEvent } from "react";
import { enviarContacto, type EstadoContacto } from "@/app/acerca-de/acciones";

const ESTADO_INICIAL: EstadoContacto = { estado: "inicial" };

// Remounting the inner form with a new key is what takes the action state
// back to "inicial" when the visitor asks to send another message.
export default function FormularioContacto() {
  const [envio, setEnvio] = useState(0);
  return <Formulario key={envio} onOtroMensaje={() => setEnvio((n) => n + 1)} />;
}

function Formulario({ onOtroMensaje }: { onOtroMensaje: () => void }) {
  const [estado, accion, enviando] = useActionState(enviarContacto, ESTADO_INICIAL);
  const [vibrando, setVibrando] = useState(false);

  const vibrar = () => {
    setVibrando(true);
    setTimeout(() => setVibrando(false), 400);
  };

  // The browser blocks empty or malformed fields (required, type="email") and
  // fires "invalid" on each one (handled per field, as it does not bubble);
  // fields with only spaces pass that check, so catch them here.
  const alEnviar = (e: FormEvent<HTMLFormElement>) => {
    const datos = new FormData(e.currentTarget);
    const vacio = ["nombre", "correo", "mensaje"].some(
      (campo) => String(datos.get(campo) ?? "").trim() === "",
    );
    if (vacio) {
      e.preventDefault();
      vibrar();
    }
  };

  const valores = estado.estado === "error" ? estado.valores : null;

  return (
    <form
      className={"contact-form" + (vibrando ? " shake" : "")}
      action={accion}
      onSubmit={alEnviar}
    >
      {estado.estado === "enviado" ? (
        <div className="terminal-success">
          <div className="term-bar">
            <span className="dot r"></span>
            <span className="dot y"></span>
            <span className="dot g"></span>
            <span className="term-title">VAULT-OS // TERMINAL</span>
          </div>
          <div className="term-body" aria-live="polite">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span> ./send_message --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success">
              &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS,{" "}
              {estado.nombre.toUpperCase()}.<span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={onOtroMensaje}>
                ENVIAR OTRO MENSAJE
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {estado.estado === "error" && (
            <div className="terminal-success terminal-error" style={{ marginBottom: 20 }}>
              <div className="term-bar">
                <span className="dot r"></span>
                <span className="dot y"></span>
                <span className="dot g"></span>
                <span className="term-title">VAULT-OS // TERMINAL</span>
              </div>
              <div className="term-body" role="alert">
                <div className="line">
                  <span className="prompt">vault@arcade:~$</span> ./send_message --to=team
                </div>
                <div className="line success">
                  &gt; [ERROR] {estado.mensaje}
                  <span className="caret">_</span>
                </div>
              </div>
            </div>
          )}
          <div className="field">
            <label htmlFor="contacto-nombre">NOMBRE</label>
            <input
              id="contacto-nombre"
              name="nombre"
              onInvalid={vibrar}
              required
              defaultValue={valores?.nombre}
              placeholder="px_kai"
            />
          </div>
          <div className="field">
            <label htmlFor="contacto-correo">CORREO ELECTRÓNICO</label>
            <input
              id="contacto-correo"
              name="correo"
              onInvalid={vibrar}
              type="email"
              required
              defaultValue={valores?.correo}
              placeholder="jugador@vault.gg"
            />
          </div>
          <div className="field">
            <label htmlFor="contacto-mensaje">MENSAJE</label>
            <textarea
              id="contacto-mensaje"
              name="mensaje"
              onInvalid={vibrar}
              rows={5}
              required
              defaultValue={valores?.mensaje}
              placeholder="Cuéntanos qué tienes en mente…"
            ></textarea>
          </div>
          {/* Honeypot: hidden from people and screen readers, filled in only by bots. */}
          <div
            aria-hidden="true"
            style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
          >
            <label htmlFor="contacto-web">WEB</label>
            <input id="contacto-web" name="web" tabIndex={-1} autoComplete="off" />
          </div>
          <button
            className="btn xl press"
            type="submit"
            disabled={enviando}
            style={{ width: "100%" }}
          >
            {enviando ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      )}
    </form>
  );
}
