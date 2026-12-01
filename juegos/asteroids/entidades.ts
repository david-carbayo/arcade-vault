import {
  ALTO,
  ANCHO,
  APERTURA_TRIPLE,
  BRILLO,
  COLORES,
  EMPUJE_NAVE,
  ENFRIAMIENTO_DISPARO,
  FRICCION_NAVE,
  GIRO_NAVE,
  INVENCIBILIDAD,
  NARIZ_NAVE,
  RADIO_BALA,
  RADIO_NAVE,
  RADIO_POWERUP,
  RADIOS,
  VARIACION_VELOCIDAD_ASTEROIDE,
  VELOCIDAD_BALA,
  VELOCIDAD_GIRO_ASTEROIDE,
  VELOCIDAD_PARTICULA_MAX,
  VELOCIDAD_PARTICULA_MIN,
  VELOCIDAD_POWERUP_MAX,
  VELOCIDAD_POWERUP_MIN,
  VELOCIDADES,
  VERTICES_MAX,
  VERTICES_MIN,
  VIDA_BALA,
  VIDA_PARTICULA_MAX,
  VIDA_PARTICULA_MIN,
  VIDA_POWERUP,
} from "./constantes";

// ── Utilidades ────────────────────────────────────────────────────────────────

// Espacio toroidal: lo que sale por un borde entra por el opuesto.
export const envolver = (v: number, max: number) => ((v % max) + max) % max;
export const distancia = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const azar = (min: number, max: number) => min + Math.random() * (max - min);
export const azarEntero = (min: number, max: number) => Math.floor(azar(min, max + 1));

// Teclas que mantienen pulsadas la nave; el motor las lee del teclado.
export interface ControlesNave {
  izquierda: boolean;
  derecha: boolean;
  propulsar: boolean;
}

function conBrillo(ctx: CanvasRenderingContext2D, color: string, dibujar: () => void) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = BRILLO;
  dibujar();
  ctx.restore();
}

// ── Bala ──────────────────────────────────────────────────────────────────────

export class Bala {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl = VIDA_BALA;
  radio = RADIO_BALA;
  muerto = false;

  constructor(x: number, y: number, angulo: number) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angulo) * VELOCIDAD_BALA;
    this.vy = Math.sin(angulo) * VELOCIDAD_BALA;
  }

  actualizar(dt: number) {
    this.x = envolver(this.x + this.vx * dt, ANCHO);
    this.y = envolver(this.y + this.vy * dt, ALTO);
    this.ttl -= dt;
    if (this.ttl <= 0) this.muerto = true;
  }

  dibujar(ctx: CanvasRenderingContext2D) {
    conBrillo(ctx, COLORES.bala, () => {
      ctx.fillStyle = COLORES.bala;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radio, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

// ── Asteroide ─────────────────────────────────────────────────────────────────

export class Asteroide {
  x: number;
  y: number;
  tamano: number;
  radio: number;
  vx: number;
  vy: number;
  velocidadGiro: number;
  giro: number;
  vertices: [number, number][] = [];
  muerto = false;

  constructor(x: number, y: number, tamano: number) {
    this.x = x;
    this.y = y;
    this.tamano = tamano;
    this.radio = RADIOS[tamano];

    const angulo = azar(0, Math.PI * 2);
    const velocidad =
      VELOCIDADES[tamano] + azar(-VARIACION_VELOCIDAD_ASTEROIDE, VARIACION_VELOCIDAD_ASTEROIDE);
    this.vx = Math.cos(angulo) * velocidad;
    this.vy = Math.sin(angulo) * velocidad;
    this.velocidadGiro = azar(-VELOCIDAD_GIRO_ASTEROIDE, VELOCIDAD_GIRO_ASTEROIDE);
    this.giro = azar(0, Math.PI * 2);

    // Polígono irregular.
    const n = azarEntero(VERTICES_MIN, VERTICES_MAX);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radio * azar(0.6, 1.0);
      this.vertices.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  actualizar(dt: number) {
    this.x = envolver(this.x + this.vx * dt, ANCHO);
    this.y = envolver(this.y + this.vy * dt, ALTO);
    this.giro += this.velocidadGiro * dt;
  }

  // Un grande da dos medianos y un mediano dos pequeños; los pequeños no se parten.
  partir(): Asteroide[] {
    if (this.tamano <= 1) return [];
    return [
      new Asteroide(this.x, this.y, this.tamano - 1),
      new Asteroide(this.x, this.y, this.tamano - 1),
    ];
  }

  dibujar(ctx: CanvasRenderingContext2D) {
    conBrillo(ctx, COLORES.asteroide, () => {
      ctx.translate(this.x, this.y);
      ctx.rotate(this.giro);
      ctx.strokeStyle = COLORES.asteroide;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(this.vertices[0][0], this.vertices[0][1]);
      for (let i = 1; i < this.vertices.length; i++) {
        ctx.lineTo(this.vertices[i][0], this.vertices[i][1]);
      }
      ctx.closePath();
      ctx.stroke();
    });
  }
}

// ── Power-up de triple disparo ────────────────────────────────────────────────

export class PowerUp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radio = RADIO_POWERUP;
  ttl = VIDA_POWERUP;
  muerto = false;
  private tiempo = 0; // para el pulso, sin leer el reloj del navegador

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    const angulo = azar(0, Math.PI * 2);
    const velocidad = azar(VELOCIDAD_POWERUP_MIN, VELOCIDAD_POWERUP_MAX);
    this.vx = Math.cos(angulo) * velocidad;
    this.vy = Math.sin(angulo) * velocidad;
  }

  actualizar(dt: number) {
    this.x = envolver(this.x + this.vx * dt, ANCHO);
    this.y = envolver(this.y + this.vy * dt, ALTO);
    this.ttl -= dt;
    this.tiempo += dt;
    if (this.ttl <= 0) this.muerto = true;
  }

  dibujar(ctx: CanvasRenderingContext2D) {
    // Parpadea los dos últimos segundos antes de desaparecer.
    if (this.ttl < 2 && Math.floor(this.ttl * 8) % 2 === 0) return;
    const pulso = 0.85 + Math.sin((this.tiempo * 1000) / 150) * 0.15;
    conBrillo(ctx, COLORES.powerUp, () => {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = COLORES.powerUp;
      ctx.lineWidth = 2;
      const r = this.radio * pulso;
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      ctx.fillStyle = COLORES.powerUp;
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("3x", this.x, this.y);
    });
  }
}

// ── Nave ──────────────────────────────────────────────────────────────────────

export class Nave {
  x = ANCHO / 2;
  y = ALTO / 2;
  angulo = -Math.PI / 2;
  vx = 0;
  vy = 0;
  radio = RADIO_NAVE;
  propulsando = false;
  invencible = INVENCIBILIDAD;
  enfriamiento = 0;
  tripleDisparo = 0;
  muerto = false;

  reiniciar() {
    this.x = ANCHO / 2;
    this.y = ALTO / 2;
    this.angulo = -Math.PI / 2;
    this.vx = 0;
    this.vy = 0;
    this.propulsando = false;
    this.invencible = INVENCIBILIDAD;
    this.enfriamiento = 0;
    this.muerto = false;
  }

  actualizar(dt: number, controles: ControlesNave) {
    if (this.muerto) return;
    if (this.invencible > 0) this.invencible -= dt;
    if (this.enfriamiento > 0) this.enfriamiento -= dt;
    if (this.tripleDisparo > 0) this.tripleDisparo -= dt;

    if (controles.izquierda) this.angulo -= GIRO_NAVE * dt;
    if (controles.derecha) this.angulo += GIRO_NAVE * dt;

    this.propulsando = controles.propulsar;
    if (this.propulsando) {
      this.vx += Math.cos(this.angulo) * EMPUJE_NAVE * dt;
      this.vy += Math.sin(this.angulo) * EMPUJE_NAVE * dt;
    }

    this.vx *= FRICCION_NAVE;
    this.vy *= FRICCION_NAVE;
    this.x = envolver(this.x + this.vx * dt, ANCHO);
    this.y = envolver(this.y + this.vy * dt, ALTO);
  }

  disparar(): Bala[] {
    if (this.enfriamiento > 0 || this.muerto) return [];
    this.enfriamiento = ENFRIAMIENTO_DISPARO;
    const ox = this.x + Math.cos(this.angulo) * NARIZ_NAVE;
    const oy = this.y + Math.sin(this.angulo) * NARIZ_NAVE;
    if (this.tripleDisparo > 0) {
      return [
        new Bala(ox, oy, this.angulo - APERTURA_TRIPLE),
        new Bala(ox, oy, this.angulo),
        new Bala(ox, oy, this.angulo + APERTURA_TRIPLE),
      ];
    }
    return [new Bala(ox, oy, this.angulo)];
  }

  dibujar(ctx: CanvasRenderingContext2D) {
    if (this.muerto) return;
    // Parpadeo durante la invencibilidad de reaparición.
    if (this.invencible > 0 && Math.floor(this.invencible * 8) % 2 === 0) return;

    conBrillo(ctx, COLORES.nave, () => {
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angulo);
      ctx.strokeStyle = COLORES.nave;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";

      // Silueta clásica: triángulo con muesca trasera.
      ctx.beginPath();
      ctx.moveTo(20, 0); // nariz
      ctx.lineTo(-12, -9); // ala izquierda
      ctx.lineTo(-7, 0); // muesca trasera
      ctx.lineTo(-12, 9); // ala derecha
      ctx.closePath();
      ctx.stroke();

      // Llama del propulsor.
      if (this.propulsando && Math.random() > 0.35) {
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.lineTo(-8 - azar(6, 14), 0);
        ctx.lineTo(-8, 4);
        ctx.strokeStyle = COLORES.llama;
        ctx.shadowColor = COLORES.llama;
        ctx.stroke();
      }
    });
  }
}

// ── Partícula de explosión ────────────────────────────────────────────────────

export class Particula {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  ttl: number;
  muerto = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    const angulo = azar(0, Math.PI * 2);
    const velocidad = azar(VELOCIDAD_PARTICULA_MIN, VELOCIDAD_PARTICULA_MAX);
    this.vx = Math.cos(angulo) * velocidad;
    this.vy = Math.sin(angulo) * velocidad;
    this.vida = azar(VIDA_PARTICULA_MIN, VIDA_PARTICULA_MAX);
    this.ttl = this.vida;
  }

  actualizar(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.muerto = true;
  }

  dibujar(ctx: CanvasRenderingContext2D) {
    const alfa = this.ttl / this.vida;
    ctx.strokeStyle = `rgba(${COLORES.particula}, ${alfa.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}
