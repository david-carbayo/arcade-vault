"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ALTO, ANCHO, VIDAS_INICIALES } from "./constantes";
import { crearPartida } from "./motor";
import type { MarcadorAsteroids, PartidaAsteroids } from "./tipos";

const MARCADOR_INICIAL: MarcadorAsteroids = {
  estado: "inicio",
  pausado: false,
  puntuacion: 0,
  vidas: VIDAS_INICIALES,
  nivel: 1,
};

// Teclas de pausa: las escucha la aplicación, no el motor.
const TECLAS_PAUSA = new Set(["KeyP", "Escape"]);

function sePuedePausar(m: MarcadorAsteroids) {
  return m.estado === "jugando" || m.estado === "muerto";
}

// Pantalla de juego de ASTEROIDS (SPEC 06): HUD de React, CRT y el canvas del motor.
// El HUD solo pinta lo que el motor manda por alCambiarMarcador.
// La aplicación decide la pausa (botón, P, Esc, pestaña oculta) y el fin (botón FIN).
export default function JuegoAsteroids() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const partidaRef = useRef<PartidaAsteroids | null>(null);
  const marcadorRef = useRef<MarcadorAsteroids>(MARCADOR_INICIAL);
  const [marcador, setMarcador] = useState<MarcadorAsteroids>(MARCADOR_INICIAL);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Resolución lógica 800×600 multiplicada por devicePixelRatio para que las líneas se vean nítidas.
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(ANCHO * dpr);
    canvas.height = Math.round(ALTO * dpr);

    const partida = crearPartida(canvas, {
      alCambiarMarcador: (m) => {
        marcadorRef.current = m;
        setMarcador(m);
      },
      // Las puntuaciones aún no se guardan: la spec de puntuaciones se colgará de aquí.
      alTerminarPartida: () => {},
    });
    partidaRef.current = partida;

    function alPulsar(e: KeyboardEvent) {
      if (!TECLAS_PAUSA.has(e.code)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (marcadorRef.current.pausado) partida.reanudar();
      else partida.pausar();
    }

    // Autopausa: al ocultar la pestaña. Al volver sigue en pausa hasta que el jugador la quite.
    function alCambiarVisibilidad() {
      if (document.hidden) partida.pausar();
    }

    window.addEventListener("keydown", alPulsar);
    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    return () => {
      window.removeEventListener("keydown", alPulsar);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      partida.destruir();
      partidaRef.current = null;
    };
  }, []);

  // Tras el clic el botón pierde el foco, para que Espacio no lo vuelva a pulsar.
  function alPulsarPausa(e: MouseEvent<HTMLButtonElement>) {
    e.currentTarget.blur();
    const partida = partidaRef.current;
    if (!partida) return;
    if (marcadorRef.current.pausado) partida.reanudar();
    else partida.pausar();
  }

  function alPulsarFin(e: MouseEvent<HTMLButtonElement>) {
    e.currentTarget.blur();
    partidaRef.current?.terminar();
  }

  const botonesActivos = sePuedePausar(marcador);

  const vidas = marcador.vidas > 0 ? Array(marcador.vidas).fill("♥").join(" ") : "—";

  return (
    <div className="av-player fade-in">
      <div className="player-hud">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div className="hud-stat">
            <div className="l">Jugador</div>
            <div className="v" style={{ color: "var(--ink)" }}>
              INVITADO
            </div>
          </div>
          <div className="hud-stat">
            <div className="l">Puntuación</div>
            <div className="v">{marcador.puntuacion}</div>
          </div>
          <div className="hud-stat lives">
            <div className="l">Vidas</div>
            <div className="v">{vidas}</div>
          </div>
          <div className="hud-stat level">
            <div className="l">Nivel</div>
            <div className="v">{String(marcador.nivel).padStart(2, "0")}</div>
          </div>
        </div>
        <div className="hud-actions">
          <button
            type="button"
            className="btn yellow"
            onClick={alPulsarPausa}
            disabled={!botonesActivos}
          >
            {marcador.pausado ? "REANUDAR" : "PAUSA"}
          </button>
          <button
            type="button"
            className="btn magenta"
            onClick={alPulsarFin}
            disabled={!botonesActivos}
          >
            FIN
          </button>
          <Link href="/juegos/asteroids" className="btn ghost">
            SALIR
          </Link>
        </div>
      </div>

      <div className="crt">
        <div className="crt-screen">
          <canvas
            ref={canvasRef}
            className="asteroids-canvas"
            width={ANCHO}
            height={ALTO}
            aria-label="Pantalla de juego de ASTEROIDS"
          />
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>ASTEROIDS · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>
      <p className="aviso-teclado">ASTEROIDS SE JUEGA CON TECLADO</p>
    </div>
  );
}
