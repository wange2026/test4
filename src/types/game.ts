export interface Stone {
  id: string;
  name: string;
  weight: number;
  flatness: number;
  smoothness: number;
  color: string;
  edgeColor: string;
  size: number;
  description: string;
}

export interface ThrowParams {
  angle: number;
  power: number;
  spin: number;
}

export interface StoneState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  angularVelocity: number;
  isFlying: boolean;
  isSinking: boolean;
  sinkDepth: number;
  opacity: number;
}

export interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  lineWidth: number;
}

export interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  opacity: number;
}

export interface GameState {
  phase: 'idle' | 'aiming' | 'flying' | 'finished';
  bounces: number;
  distance: number;
  score: number;
  maxHeight: number;
  currentStone: Stone | null;
  throwParams: ThrowParams;
  stoneState: StoneState | null;
  ripples: Ripple[];
  splashes: SplashParticle[];
  showTrajectory: boolean;
}

export type GamePhase = 'idle' | 'aiming' | 'flying' | 'finished';

export interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  speed: number;
}

export interface Reed {
  x: number;
  baseY: number;
  height: number;
  swayOffset: number;
  thickness: number;
}
