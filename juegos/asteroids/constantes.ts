// Constantes de jugabilidad portadas de references/started-games/02-asteroids/game.js.
// Solo cambian los colores, que siguen la paleta neón de Arcade Vault.

// Resolución lógica del canvas.
export const ANCHO = 800;
export const ALTO = 600;

// Bucle: dt máximo por frame, en segundos.
export const DT_MAXIMO = 0.05;

// Asteroides, indexados por tamaño: 1 pequeño, 2 mediano, 3 grande.
export const RADIOS = [0, 16, 30, 50];
export const VELOCIDADES = [0, 85, 55, 32]; // velocidad base, px/s
export const PUNTOS = [0, 100, 50, 20];
export const VARIACION_VELOCIDAD_ASTEROIDE = 15; // ± px/s
export const VELOCIDAD_GIRO_ASTEROIDE = 1.2; // ± rad/s
export const VERTICES_MIN = 8;
export const VERTICES_MAX = 13;
export const TAMANO_GRANDE = 3;
export const DISTANCIA_SEGURA = 130; // px desde el centro al crear asteroides
export const ASTEROIDES_BASE = 3; // por nivel: 3 + nivel

// Nave.
export const RADIO_NAVE = 12;
export const GIRO_NAVE = 3.5; // rad/s
export const EMPUJE_NAVE = 260; // px/s²
export const FRICCION_NAVE = 0.987; // factor por frame
export const INVENCIBILIDAD = 3; // s tras reaparecer
export const ENFRIAMIENTO_DISPARO = 0.2; // s
export const NARIZ_NAVE = 21; // px desde el centro a la salida de las balas
export const FACTOR_CHOQUE = 0.82; // radio del asteroide en el choque con la nave

// Balas.
export const VELOCIDAD_BALA = 520; // px/s
export const VIDA_BALA = 1.1; // s
export const RADIO_BALA = 2;

// Power-up de triple disparo.
export const PROB_POWERUP = 0.15;
export const DURACION_POWERUP = 5; // s
export const VIDA_POWERUP = 12; // s
export const BAJAS_POWERUP_GARANTIZADO = 5; // el original lo garantiza a la quinta baja
export const APERTURA_TRIPLE = 0.18; // rad
export const RADIO_POWERUP = 12;
export const VELOCIDAD_POWERUP_MIN = 20; // px/s
export const VELOCIDAD_POWERUP_MAX = 40; // px/s

// Partida.
export const VIDAS_INICIALES = 3;
export const ESPERA_REAPARICION = 2; // s

// Partículas.
export const VELOCIDAD_PARTICULA_MIN = 30; // px/s
export const VELOCIDAD_PARTICULA_MAX = 130; // px/s
export const VIDA_PARTICULA_MIN = 0.4; // s
export const VIDA_PARTICULA_MAX = 1.1; // s
export const PARTICULAS_NAVE = 14;
export const PARTICULAS_POR_TAMANO = 5;

// Colores neón (mismos valores que las variables de app/globals.css).
export const COLORES = {
  fondo: "#000",
  nave: "#00f5ff", // --cyan
  asteroide: "#ff006e", // --magenta
  bala: "#f5ff00", // --yellow
  powerUp: "#f5ff00", // --yellow
  llama: "rgba(255, 130, 0, 0.85)",
  particula: "255, 0, 110", // --magenta en RGB, para el canal alfa
  hud: "#00f5ff",
  hudTriple: "#f5ff00",
  texto: "#e6e9ff", // --ink
  textoTenue: "rgba(230, 233, 255, 0.65)",
  titulo: "#ff006e",
} as const;

// Brillo (shadowBlur) de las líneas.
export const BRILLO = 10;
