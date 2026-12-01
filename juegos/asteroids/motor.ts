// Motor de ASTEROIDS (SPEC 06), portado de references/started-games/02-asteroids/game.js.
// Sin React y sin efectos al cargar el módulo: nada toca window ni document hasta crearPartida.
// La pausa la decide la aplicación con pausar() / reanudar(); el motor nunca se pausa solo.

import {
  ALTO,
  ANCHO,
  ASTEROIDES_BASE,
  BAJAS_POWERUP_GARANTIZADO,
  BRILLO,
  COLORES,
  DISTANCIA_SEGURA,
  DT_MAXIMO,
  DURACION_POWERUP,
  ESPERA_REAPARICION,
  FACTOR_CHOQUE,
  PARTICULAS_NAVE,
  PARTICULAS_POR_TAMANO,
  PROB_POWERUP,
  PUNTOS,
  TAMANO_GRANDE,
  VIDAS_INICIALES,
} from "./constantes";
import { Asteroide, Bala, Nave, Particula, PowerUp, azar, distancia } from "./entidades";
import type {
  EstadoAsteroids,
  MarcadorAsteroids,
  OpcionesPartida,
  PartidaAsteroids,
} from "./tipos";

// Teclas del juego: el motor las escucha y evita que hagan scroll mientras está montado.
const TECLAS_JUEGO = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "Space"]);

export function crearPartida(
  canvas: HTMLCanvasElement,
  opciones: OpcionesPartida,
): PartidaAsteroids {
  const contexto = canvas.getContext("2d");
  if (!contexto) throw new Error("[asteroids] El navegador no ofrece un contexto 2D de canvas.");
  const ctx: CanvasRenderingContext2D = contexto;

  // Fuentes de la plataforma (next/font), leídas de las variables CSS del canvas.
  const estilos = getComputedStyle(canvas);
  const fuentePixel = estilos.getPropertyValue("--pixel").trim() || "monospace";
  const fuenteMono = estilos.getPropertyValue("--mono").trim() || "monospace";

  // ── Teclado ─────────────────────────────────────────────────────────────────

  const teclas: Record<string, boolean> = {};
  const recienPulsadas: Record<string, boolean> = {};

  function alPulsar(e: KeyboardEvent) {
    if (!TECLAS_JUEGO.has(e.code)) return;
    e.preventDefault();
    if (!teclas[e.code]) recienPulsadas[e.code] = true;
    teclas[e.code] = true;
  }

  function alSoltar(e: KeyboardEvent) {
    if (!TECLAS_JUEGO.has(e.code)) return;
    e.preventDefault();
    teclas[e.code] = false;
  }

  // Si la ventana pierde el foco, el keyup no llega: se sueltan todas las teclas.
  function soltarTodas() {
    for (const codigo of Object.keys(teclas)) teclas[codigo] = false;
    for (const codigo of Object.keys(recienPulsadas)) recienPulsadas[codigo] = false;
  }

  function pulsada(codigo: string): boolean {
    const valor = recienPulsadas[codigo] ?? false;
    recienPulsadas[codigo] = false;
    return valor;
  }

  window.addEventListener("keydown", alPulsar);
  window.addEventListener("keyup", alSoltar);
  window.addEventListener("blur", soltarTodas);

  // ── Estado de la partida ────────────────────────────────────────────────────

  let estado: EstadoAsteroids = "inicio";
  let pausado = false;
  let nave = new Nave();
  let balas: Bala[] = [];
  let asteroides: Asteroide[] = [];
  let particulas: Particula[] = [];
  let powerUps: PowerUp[] = [];
  let puntuacion = 0;
  let vidas = VIDAS_INICIALES;
  let nivel = 1;
  let esperaReaparicion = 0;
  let powerUpSoltado = false;
  let bajasDesdePowerUp = 0;
  let reloj = 0; // segundos sin pausa, para el parpadeo de los textos

  function crearAsteroides(cantidad: number) {
    for (let i = 0; i < cantidad; i++) {
      let x: number;
      let y: number;
      do {
        x = azar(0, ANCHO);
        y = azar(0, ALTO);
      } while (Math.hypot(x - ANCHO / 2, y - ALTO / 2) < DISTANCIA_SEGURA);
      asteroides.push(new Asteroide(x, y, TAMANO_GRANDE));
    }
  }

  function iniciarPartida() {
    nave = new Nave();
    balas = [];
    asteroides = [];
    particulas = [];
    powerUps = [];
    powerUpSoltado = false;
    bajasDesdePowerUp = 0;
    puntuacion = 0;
    vidas = VIDAS_INICIALES;
    nivel = 1;
    estado = "jugando";
    crearAsteroides(ASTEROIDES_BASE + nivel);
  }

  function siguienteNivel() {
    nivel++;
    balas = [];
    particulas = [];
    powerUps = [];
    powerUpSoltado = false;
    bajasDesdePowerUp = 0;
    nave.reiniciar();
    crearAsteroides(ASTEROIDES_BASE + nivel);
  }

  function explotar(x: number, y: number, cantidad: number) {
    for (let i = 0; i < cantidad; i++) particulas.push(new Particula(x, y));
  }

  // Única salida a "fin": por la última vida o por terminar(). Solo actúa una vez por partida.
  function finalizar() {
    if (estado !== "jugando" && estado !== "muerto") return;
    estado = "fin";
    pausado = false;
    opciones.alTerminarPartida({ puntuacion, nivel });
  }

  function perderVida() {
    explotar(nave.x, nave.y, PARTICULAS_NAVE);
    nave.muerto = true;
    vidas--;
    if (vidas <= 0) {
      finalizar();
    } else {
      estado = "muerto";
      esperaReaparicion = ESPERA_REAPARICION;
    }
  }

  // ── Marcador: solo se emite cuando cambia algún campo ──────────────────────

  let ultimoMarcador: MarcadorAsteroids | null = null;

  function emitirMarcador() {
    const marcador: MarcadorAsteroids = { estado, pausado, puntuacion, vidas, nivel };
    const anterior = ultimoMarcador;
    if (
      anterior &&
      anterior.estado === marcador.estado &&
      anterior.pausado === marcador.pausado &&
      anterior.puntuacion === marcador.puntuacion &&
      anterior.vidas === marcador.vidas &&
      anterior.nivel === marcador.nivel
    ) {
      return;
    }
    ultimoMarcador = marcador;
    opciones.alCambiarMarcador(marcador);
  }

  // ── Actualizar ──────────────────────────────────────────────────────────────

  function actualizarParticulas(dt: number) {
    particulas.forEach((p) => p.actualizar(dt));
    particulas = particulas.filter((p) => !p.muerto);
  }

  function actualizar(dt: number) {
    reloj += dt;

    if (estado === "inicio") {
      if (pulsada("Space")) iniciarPartida();
      return;
    }

    if (estado === "fin") {
      if (pulsada("Space")) {
        iniciarPartida();
        return;
      }
      actualizarParticulas(dt);
      return;
    }

    if (estado === "muerto") {
      pulsada("Space"); // un disparo durante la espera no se guarda para después
      esperaReaparicion -= dt;
      actualizarParticulas(dt);
      asteroides.forEach((a) => a.actualizar(dt));
      if (esperaReaparicion <= 0) {
        estado = "jugando";
        nave.reiniciar();
      }
      return;
    }

    // Disparar.
    if (pulsada("Space")) balas.push(...nave.disparar());

    nave.actualizar(dt, {
      izquierda: teclas.ArrowLeft ?? false,
      derecha: teclas.ArrowRight ?? false,
      propulsar: teclas.ArrowUp ?? false,
    });
    balas.forEach((b) => b.actualizar(dt));
    asteroides.forEach((a) => a.actualizar(dt));
    particulas.forEach((p) => p.actualizar(dt));
    powerUps.forEach((p) => p.actualizar(dt));

    balas = balas.filter((b) => !b.muerto);
    particulas = particulas.filter((p) => !p.muerto);
    powerUps = powerUps.filter((p) => !p.muerto);

    // Nave recoge power-up.
    for (const p of powerUps) {
      if (!p.muerto && distancia(nave, p) < nave.radio + p.radio) {
        p.muerto = true;
        nave.tripleDisparo = DURACION_POWERUP;
      }
    }

    // Bala contra asteroide.
    const nuevos: Asteroide[] = [];
    for (const b of balas) {
      for (const a of asteroides) {
        if (!a.muerto && !b.muerto && distancia(b, a) < a.radio) {
          b.muerto = true;
          a.muerto = true;
          puntuacion += PUNTOS[a.tamano];
          explotar(a.x, a.y, a.tamano * PARTICULAS_POR_TAMANO);
          nuevos.push(...a.partir());
          if (!powerUpSoltado) {
            bajasDesdePowerUp++;
            const garantizado = bajasDesdePowerUp >= BAJAS_POWERUP_GARANTIZADO;
            if (garantizado || Math.random() < PROB_POWERUP) {
              powerUps.push(new PowerUp(a.x, a.y));
              powerUpSoltado = true;
            }
          }
        }
      }
    }
    asteroides = asteroides.filter((a) => !a.muerto).concat(nuevos);
    balas = balas.filter((b) => !b.muerto);

    // Nave contra asteroide.
    if (nave.invencible <= 0) {
      for (const a of asteroides) {
        if (distancia(nave, a) < nave.radio + a.radio * FACTOR_CHOQUE) {
          perderVida();
          break;
        }
      }
    }

    // Nivel completado.
    if (estado === "jugando" && asteroides.length === 0) siguienteNivel();
  }

  // ── Dibujar ─────────────────────────────────────────────────────────────────

  function texto(
    contenido: string,
    x: number,
    y: number,
    fuente: string,
    color: string,
    alineacion: CanvasTextAlign = "center",
    brillo = 0,
  ) {
    ctx.save();
    ctx.font = fuente;
    ctx.fillStyle = color;
    ctx.textAlign = alineacion;
    ctx.textBaseline = "alphabetic";
    if (brillo > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur = brillo;
    }
    ctx.fillText(contenido, x, y);
    ctx.restore();
  }

  function dibujarIconoVida(x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.strokeStyle = COLORES.nave;
    ctx.shadowColor = COLORES.nave;
    ctx.shadowBlur = BRILLO / 2;
    ctx.lineWidth = 1.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-6, -5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function dibujarHud() {
    texto(`PUNTOS ${puntuacion}`, 14, 28, `12px ${fuentePixel}`, COLORES.hud, "left", 6);
    texto(`NIVEL ${nivel}`, ANCHO / 2, 28, `12px ${fuentePixel}`, COLORES.hud, "center", 6);
    for (let i = 0; i < vidas; i++) dibujarIconoVida(ANCHO - 16 - i * 22, 20);
    if (nave.tripleDisparo > 0) {
      texto(
        `3x ${nave.tripleDisparo.toFixed(1)}s`,
        14,
        50,
        `12px ${fuentePixel}`,
        COLORES.hudTriple,
        "left",
        6,
      );
    }
  }

  function velo() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, ANCHO, ALTO);
  }

  function dibujarInicio() {
    texto("ASTEROIDS", ANCHO / 2, ALTO / 2 - 70, `44px ${fuentePixel}`, COLORES.titulo, "center", 18);
    if (Math.floor(reloj * 2) % 2 === 0) {
      texto(
        "PULSA ESPACIO PARA EMPEZAR",
        ANCHO / 2,
        ALTO / 2,
        `16px ${fuentePixel}`,
        COLORES.hud,
        "center",
        10,
      );
    }
    const controles = `16px ${fuenteMono}`;
    texto("← →  ROTAR", ANCHO / 2, ALTO / 2 + 60, controles, COLORES.textoTenue);
    texto("↑  PROPULSAR", ANCHO / 2, ALTO / 2 + 86, controles, COLORES.textoTenue);
    texto("ESPACIO  DISPARAR", ANCHO / 2, ALTO / 2 + 112, controles, COLORES.textoTenue);
  }

  function dibujarFin() {
    velo();
    texto("GAME OVER", ANCHO / 2, ALTO / 2 - 30, `44px ${fuentePixel}`, COLORES.titulo, "center", 18);
    texto(
      `PUNTUACIÓN: ${puntuacion}`,
      ANCHO / 2,
      ALTO / 2 + 20,
      `16px ${fuentePixel}`,
      COLORES.hudTriple,
      "center",
      8,
    );
    texto("ESPACIO PARA REINICIAR", ANCHO / 2, ALTO / 2 + 60, `16px ${fuenteMono}`, COLORES.textoTenue);
  }

  function dibujarPausa() {
    velo();
    texto("PAUSA", ANCHO / 2, ALTO / 2 + 14, `40px ${fuentePixel}`, COLORES.hud, "center", 18);
  }

  function dibujar() {
    // El canvas mide ANCHO × ALTO × devicePixelRatio: se escala a la resolución lógica.
    const escala = canvas.width / ANCHO;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.fillStyle = COLORES.fondo;
    ctx.fillRect(0, 0, ANCHO, ALTO);

    if (estado === "inicio") {
      dibujarInicio();
      return;
    }

    particulas.forEach((p) => p.dibujar(ctx));
    asteroides.forEach((a) => a.dibujar(ctx));
    powerUps.forEach((p) => p.dibujar(ctx));
    balas.forEach((b) => b.dibujar(ctx));
    nave.dibujar(ctx);
    dibujarHud();

    if (estado === "fin") dibujarFin();
    else if (pausado) dibujarPausa();
  }

  // ── Bucle ───────────────────────────────────────────────────────────────────

  let ultimoInstante: number | null = null;
  let idFrame = 0;
  let destruida = false;

  function bucle(instante: number) {
    if (destruida) return;
    const dt =
      ultimoInstante === null ? 0 : Math.min((instante - ultimoInstante) / 1000, DT_MAXIMO);
    ultimoInstante = instante;
    if (!pausado) actualizar(dt);
    dibujar();
    emitirMarcador();
    idFrame = requestAnimationFrame(bucle);
  }

  emitirMarcador();
  idFrame = requestAnimationFrame(bucle);

  // ── Interfaz para la aplicación ─────────────────────────────────────────────

  return {
    pausar() {
      if (destruida || pausado || (estado !== "jugando" && estado !== "muerto")) return;
      pausado = true;
      emitirMarcador();
    },
    reanudar() {
      if (destruida || !pausado) return;
      pausado = false;
      soltarTodas(); // lo pulsado durante la pausa no cuenta
      ultimoInstante = null;
      emitirMarcador();
    },
    terminar() {
      if (destruida) return;
      finalizar();
      emitirMarcador();
    },
    destruir() {
      if (destruida) return;
      destruida = true;
      cancelAnimationFrame(idFrame);
      window.removeEventListener("keydown", alPulsar);
      window.removeEventListener("keyup", alSoltar);
      window.removeEventListener("blur", soltarTodas);
    },
  };
}
