"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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

// Pantalla de juego de ASTEROIDS (SPEC 06): HUD de React, CRT y el canvas del motor.
// El HUD solo pinta lo que el motor manda por alCambiarMarcador.
export default function JuegoAsteroids() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const partidaRef = useRef<PartidaAsteroids | null>(null);
  const [marcador, setMarcador] = useState<MarcadorAsteroids>(MARCADOR_INICIAL);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Resolución lógica 800×600 multiplicada por devicePixelRatio para que las líneas se vean nítidas.
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(ANCHO * dpr);
    canvas.height = Math.round(ALTO * dpr);

    const partida = crearPartida(canvas, {
      alCambiarMarcador: setMarcador,
      // Las puntuaciones aún no se guardan: la spec de puntuaciones se colgará de aquí.
      alTerminarPartida: () => {},
    });
    partidaRef.current = partida;

    return () => {
      partida.destruir();
      partidaRef.current = null;
    };
  }, []);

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
          <button type="button" className="btn yellow">
            PAUSA
          </button>
          <button type="button" className="btn magenta">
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
    </div>
  );
}
