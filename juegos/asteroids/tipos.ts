export type EstadoAsteroids = "inicio" | "jugando" | "muerto" | "fin";

// Lo que el motor comunica a React.
export interface MarcadorAsteroids {
  estado: EstadoAsteroids;
  pausado: boolean;
  puntuacion: number;
  vidas: number;
  nivel: number;
}

export interface ResultadoPartida {
  puntuacion: number;
  nivel: number;
}

export interface OpcionesPartida {
  alCambiarMarcador: (marcador: MarcadorAsteroids) => void; // solo cuando cambia un campo
  alTerminarPartida: (resultado: ResultadoPartida) => void; // una vez por partida
}

export interface PartidaAsteroids {
  pausar(): void; // solo hace algo en "jugando" o "muerto"
  reanudar(): void; // solo hace algo si está pausada
  terminar(): void; // pasa a "fin" desde "jugando" o "muerto" y llama a alTerminarPartida
  destruir(): void; // cancela el bucle y quita todos los listeners
}
